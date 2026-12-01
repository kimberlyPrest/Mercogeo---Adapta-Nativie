// T2.4 — RED-P2-002A / GREEN-P2-002B: homologar versão válida.
//
// O hook decisions vive em pocketbase/hooks/compositions_homologate.js. O teste
// executa o ARQUIVO DE VERDADE com um app falso: testar uma reimplementação da
// regra provaria só que a regra existe duas vezes.
//
// O que a task exige e este teste trava:
//   - Comercial não escreve (403) — CA-2-10;
//   - só rascunho se homologa (homologado/inativo negam);
//   - contrato incompleto nega com o CAMPO, não com "erro genérico";
//   - homologar exige caso de referência APROVADO na versão exata (CA-2-13);
//   - ao homologar, a versão anterior do mesmo código vira inativa (nunca duas
//     homologadas do mesmo código — senão "a versão utilizável" fica ambígua).
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const HOOKS = path.resolve(__dirname, '../../pocketbase/hooks')
const FONTE = readFileSync(path.join(HOOKS, 'compositions_homologate.js'), 'utf8')

type Resposta = {
  status: number
  corpo: Record<string, unknown> | null
  mensagem: string
}

type Versao = {
  id: string
  code?: string
  family?: string
  version?: number
  status?: string
  source?: string
  fixture_ref?: string
  output_unit?: string
  precision?: string
  rounding?: string
  tolerance?: string
  owner_id?: string
  inputs?: string
  resources?: string
  formula_ast?: string
  inactive_reason?: string
}

type Caso = { id: string; label: string; status: string; last_run_at?: string }

const registro = (dados: Versao) => ({
  id: dados.id,
  set: (campo: string, valor: unknown) => {
    ;(dados as Record<string, unknown>)[campo] = valor
  },
  getString: (campo: string) => {
    // O caso de referência usa model_code/model_version; a composição usa
    // code/version. O registro espelha os dois nomes para o mesmo dado.
    const chave =
      campo === 'model_code' ? 'code' : campo === 'model_version' ? 'version' : campo
    const v = (dados as Record<string, unknown>)[chave]
    return v === undefined || v === null ? '' : String(v)
  },
  getInt: (campo: string) =>
    Number((dados as Record<string, unknown>)[campo === 'model_version' ? 'version' : campo] ?? 0),
  getBool: (campo: string) => Boolean((dados as Record<string, unknown>)[campo]),
})

const VERSAO_COMPLETA: Versao = {
  id: 'aaaaaaaaaaaaaaa',
  code: 'geotecnia',
  family: 'geotecnia',
  version: 2,
  status: 'rascunho',
  source: 'Planilha NR2026XXX',
  fixture_ref: 'FX-GEO-002',
  output_unit: 'm2',
  precision: '2',
  rounding: 'normal',
  tolerance: '0',
  owner_id: 'bbbbbbbbbbbbbbb',
  inputs: JSON.stringify([{ name: 'area', unit: 'm2', required: true }]),
  resources: JSON.stringify([{ id: 'r1', unit: 'kg', coefficient: '1.5', source: 'planilha' }]),
  formula_ast: JSON.stringify({ kind: 'field', field: 'area' }),
}

function rodar(entrada: {
  versao?: Partial<Versao>
  role?: string
  unidadesHomologadas?: string[]
  casos?: Caso[]
  /** false simula a matriz negando can_edit para o papel. */
  matrizPermite?: boolean
  semLinhaNaMatriz?: boolean
  id?: string
  referenceCaseId?: string
}): Resposta {
  const dados: Versao = { ...VERSAO_COMPLETA, ...entrada.versao }
  const versaoAtual = registro(dados)
  const versoes = [versaoAtual]

  const casos = (entrada.casos ?? []).map((c) =>
    registro({
      code: 'geotecnia',
      version: 2,
      ...(c as unknown as Record<string, unknown>),
    } as unknown as Versao),
  )
  const unidades = (entrada.unidadesHomologadas ?? ['m2', 'm3', 'kg', 'cm', '1']).map((codigo) => ({
    getString: (campo: string) => (campo === 'code' ? codigo : 'homologado'),
  }))

  const app: Record<string, unknown> = {
    findRecordById: (colecao: string) => {
      if (colecao === 'composition_versions') return versaoAtual
      throw new Error('nao encontrado')
    },
    findRecordsByFilter: (colecao: string, filtro: string) => {
      if (colecao === 'units') {
        const alvo = /code = '([^']*)'/.exec(filtro)
        return unidades.filter((u) => u.getString('code') === (alvo ? alvo[1] : ''))
      }
      if (colecao === 'budget_reference_cases') return casos
      if (colecao === 'role_permissions') {
        if (entrada.semLinhaNaMatriz) return []
        return [{ getBool: (campo: string) => (campo === 'can_edit' ? (entrada.matrizPermite ?? true) : false) }]
      }
      if (colecao === 'composition_versions') {
        const status = /status = '([^']*)'/.exec(filtro)
        if (status) return versoes.filter((v) => v.getString('status') === status[1])
        return versoes
      }
      return []
    },
    findCollectionByNameOrId: () => ({}),
    save: () => undefined,
  }
  app.runInTransaction = (fn: (a: unknown) => void) => fn(app)

  const resposta: Resposta = { status: 0, corpo: null, mensagem: '' }
  const json = (status: number, corpo: Record<string, unknown>) => {
    resposta.status = status
    resposta.corpo = corpo
    return corpo
  }

  const env: Record<string, unknown> = {
    $app: app,
    $apis: { requireAuth: () => ({}) },
    Record: function (this: Record<string, unknown>) {
      this.set = () => undefined
      this.id = 'auditoria'
    },
    routerAdd: (_m: string, _r: string, handler: (e: unknown) => unknown) => {
      const e = {
        auth: {
          id: 'usuario_teste',
          getString: (campo: string) => (campo === 'role' ? (entrada.role ?? 'engenharia') : ''),
        },
        requestInfo: () => ({
          body: {
            id: entrada.id ?? dados.id,
            reference_case_id: entrada.referenceCaseId ?? 'ccccccccccccccc',
          },
        }),
        json,
        badRequestError: (m: string) => {
          resposta.status = 400
          resposta.mensagem = m
        },
        forbiddenError: (m: string) => {
          resposta.status = 403
          resposta.mensagem = m
        },
      }
      handler(e)
    },
  }

  const nomes = Object.keys(env)
  // eslint-disable-next-line no-new-func
  new Function(...nomes, FONTE)(...nomes.map((n) => env[n]))
  return resposta
}

const casoAprovado: Caso = {
  id: 'ccccccccccccccc',
  label: 'Planilha de teste - 1.000 m2 com 10 cm',
  status: 'aprovado',
  last_run_at: '2026-12-01 18:27:37.719Z',
}

describe('T2.4 — homologar versão de composição', () => {
  it('homologa um rascunho completo com caso de referência aprovado', () => {
    const r = rodar({ casos: [casoAprovado] })
    expect(r.status).toBe(200)
    expect(r.corpo?.status).toBe('homologado')
    expect(r.corpo?.code).toBe('geotecnia')
    expect((r.corpo?.referenceCase as Record<string, unknown>)?.id).toBe(casoAprovado.id)
  })

  it('Comercial recebe 403 (não escreve)', () => {
    const r = rodar({ role: 'comercial', casos: [casoAprovado] })
    expect(r.status).toBe(403)
    expect(r.corpo).toBeNull()
  })

  it('versão já homologada não se homologa de novo', () => {
    const r = rodar({ versao: { status: 'homologado' }, casos: [casoAprovado] })
    expect(r.status).toBe(400)
    expect(r.corpo).toBeNull()
    expect(r.mensagem).toContain('ja esta homologada')
  })

  it('versão inativa não volta por homologação — o caminho é nova versão', () => {
    const r = rodar({ versao: { status: 'inativo' }, casos: [casoAprovado] })
    expect(r.status).toBe(400)
    expect(r.mensagem).toContain('nova versao')
  })

  it('contrato incompleto nega com o campo exato, não "erro genérico"', () => {
    const r = rodar({ versao: { fixture_ref: '' }, casos: [casoAprovado] })
    expect(r.status).toBe(400)
    expect(r.corpo?.reason).toBe('contract_incomplete')
    const faltando = (r.corpo?.missing ?? []) as Array<{ field: string }>
    expect(faltando.map((f) => f.field)).toContain('fixture_ref')
  })

  it('lista tudo que falta, não só o primeiro', () => {
    const r = rodar({
      versao: { fixture_ref: '', tolerance: '', resources: '[]' },
      casos: [casoAprovado],
    })
    expect(r.status).toBe(400)
    const campos = ((r.corpo?.missing ?? []) as Array<{ field: string }>).map((f) => f.field)
    expect(campos).toEqual(expect.arrayContaining(['fixture_ref', 'tolerance', 'resources']))
  })

  it('unidade de saída não homologada impede homologar', () => {
    const r = rodar({ versao: { output_unit: 'xyz' }, casos: [casoAprovado] })
    expect(r.status).toBe(400)
    const faltando = (r.corpo?.missing ?? []) as Array<{ field: string; reason: string }>
    expect(faltando.some((f) => f.field === 'output_unit' && f.reason === 'unit_not_homologado')).toBe(
      true,
    )
  })

  it('sem caso de referência escolhido a homologação é negada (CA-2-13)', () => {
    const r = rodar({ casos: [casoAprovado], referenceCaseId: '' })
    expect(r.status).toBe(400)
    expect(r.corpo?.reason).toBe('reference_case_required')
  })

  it('caso escolhido inexistente é negado', () => {
    const r = rodar({ casos: [casoAprovado], referenceCaseId: 'zzzzzzzzzzzzzzz' })
    expect(r.status).toBe(409)
    expect(r.corpo?.reason).toBe('reference_case_not_found')
  })

  it('caso de OUTRA versão não homologa esta (vínculo não vira atalho)', () => {
    const r = rodar({
      casos: [{ ...casoAprovado }],
      versao: { version: 3 },
    })
    expect(r.status).toBe(409)
    expect(r.corpo?.reason).toBe('reference_case_mismatch')
  })

  it('caso de referência reprovado não autoriza homologar', () => {
    const r = rodar({ casos: [{ ...casoAprovado, status: 'reprovado' }] })
    expect(r.status).toBe(409)
    expect(r.corpo?.reason).toBe('reference_case_not_approved')
    const casos = (r.corpo?.cases ?? []) as Array<{ status: string }>
    expect(casos[0].status).toBe('reprovado')
  })

  it('caso pendente (nunca executado) também não autoriza', () => {
    const r = rodar({ casos: [{ ...casoAprovado, status: 'pendente' }] })
    expect(r.status).toBe(409)
  })

  it('matriz sem permissão de editar em Modelos nega com 403', () => {
    const r = rodar({ matrizPermite: false, casos: [casoAprovado] })
    expect(r.status).toBe(403)
    expect(r.mensagem).toContain('matriz de permissoes')
  })

  it('ausência de linha na matriz não vira permissão', () => {
    const r = rodar({ semLinhaNaMatriz: true, casos: [casoAprovado] })
    expect(r.status).toBe(403)
  })

  it('admin passa mesmo sem linha na matriz', () => {
    const r = rodar({ role: 'admin', semLinhaNaMatriz: true, casos: [casoAprovado] })
    expect(r.status).toBe(200)
  })

  it('ao homologar, a versão anterior homologada vira inativa', () => {
    const anterior: Versao = {
      ...VERSAO_COMPLETA,
      id: 'ddddddddddddddd',
      version: 1,
      status: 'homologado',
    }
    const anteriorRegistro = registro(anterior)
    const dadosNovos: Versao = { ...VERSAO_COMPLETA }
    const novoRegistro = registro(dadosNovos)

    const app: Record<string, unknown> = {
      findRecordById: () => novoRegistro,
      findRecordsByFilter: (colecao: string, filtro: string) => {
        if (colecao === 'units') return [{ getString: () => 'homologado' }]
        if (colecao === 'budget_reference_cases')
          return [
            registro({
              code: 'geotecnia',
              version: 2,
              ...(casoAprovado as unknown as Record<string, unknown>),
            } as unknown as Versao),
          ]
        if (colecao === 'role_permissions') return [{ getBool: () => true }]
        if (colecao === 'composition_versions') {
          // a busca por anteriores homologadas devolve a v1
          if (filtro.indexOf("status = 'homologado'") >= 0) return [anteriorRegistro]
          return [novoRegistro]
        }
        return []
      },
      findCollectionByNameOrId: () => ({}),
      save: () => undefined,
    }
    app.runInTransaction = (fn: (a: unknown) => void) => fn(app)

    let corpo: Record<string, unknown> | null = null
    const env: Record<string, unknown> = {
      $app: app,
      $apis: { requireAuth: () => ({}) },
      Record: function (this: Record<string, unknown>) {
        this.set = () => undefined
      },
      routerAdd: (_m: string, _r: string, handler: (e: unknown) => unknown) =>
        handler({
          auth: { id: 'u', getString: () => 'engenharia' },
          requestInfo: () => ({
            body: { id: 'aaaaaaaaaaaaaaa', reference_case_id: 'ccccccccccccccc' },
          }),
          json: (_s: number, c: Record<string, unknown>) => {
            corpo = c
            return c
          },
          badRequestError: () => undefined,
          forbiddenError: () => undefined,
        }),
    }
    const nomes = Object.keys(env)
    // eslint-disable-next-line no-new-func
    new Function(...nomes, FONTE)(...nomes.map((n) => env[n]))

    expect(anterior.status).toBe('inativo')
    expect(String((anterior as Record<string, unknown>).inactive_reason)).toContain('versao 2')
    expect(dadosNovos.status).toBe('homologado')
    expect((corpo?.previousInactivated as Record<string, unknown>)?.version).toBe(1)
  })
})
