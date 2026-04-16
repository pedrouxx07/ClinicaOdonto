import { useEffect, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import './App.css'

type Paciente = {
  id: string
  nome: string
  idade: string
  telefone: string
  procedimento: string
  dataConsulta: string
  status: string
}

type FormPaciente = Omit<Paciente, 'id'>

const chaveStorage = 'clinica_odonto_dados'

const formularioInicial: FormPaciente = {
  nome: '',
  idade: '',
  telefone: '',
  procedimento: '',
  dataConsulta: '',
  status: 'Agendada',
}

function App() {
  const [listaPacientes, setListaPacientes] = useState<Paciente[]>([])
  const [dadosForm, setDadosForm] = useState<FormPaciente>(formularioInicial)
  const [idEditando, setIdEditando] = useState<string | null>(null)
  const [pesquisa, setPesquisa] = useState('')

  useEffect(() => {
    const dados = localStorage.getItem(chaveStorage)

    if (!dados) return

    try {
      const convertidos = JSON.parse(dados)

      if (Array.isArray(convertidos)) {
        setListaPacientes(convertidos)
      }
    } catch (erro) {
      console.log('Erro ao carregar os pacientes:', erro)
    }
  }, [])

  useEffect(() => {
    localStorage.setItem(chaveStorage, JSON.stringify(listaPacientes))
  }, [listaPacientes])

  function gerarId() {
    return Date.now().toString()
  }

  function mudarInput(e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, value } = e.target

    setDadosForm((valorAnterior) => ({
      ...valorAnterior,
      [name]: value,
    }))
  }

  function limparCampos() {
    setDadosForm(formularioInicial)
    setIdEditando(null)
  }

  function salvarPaciente(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()

    if (
      !dadosForm.nome.trim() ||
      !dadosForm.idade.trim() ||
      !dadosForm.telefone.trim() ||
      !dadosForm.procedimento.trim() ||
      !dadosForm.dataConsulta.trim()
    ) {
      alert('Preencha todos os campos.')
      return
    }

    if (idEditando) {
      const novaLista = listaPacientes.map((paciente) => {
        if (paciente.id === idEditando) {
          return {
            ...paciente,
            ...dadosForm,
            nome: dadosForm.nome.trim(),
          }
        }

        return paciente
      })

      setListaPacientes(novaLista)
    } else {
      const novoPaciente: Paciente = {
        id: gerarId(),
        nome: dadosForm.nome.trim(),
        idade: dadosForm.idade,
        telefone: dadosForm.telefone,
        procedimento: dadosForm.procedimento,
        dataConsulta: dadosForm.dataConsulta,
        status: dadosForm.status,
      }

      setListaPacientes([novoPaciente, ...listaPacientes])
    }

    limparCampos()
  }

  function editarPaciente(paciente: Paciente) {
    setDadosForm({
      nome: paciente.nome,
      idade: paciente.idade,
      telefone: paciente.telefone,
      procedimento: paciente.procedimento,
      dataConsulta: paciente.dataConsulta,
      status: paciente.status,
    })

    setIdEditando(paciente.id)
  }

  function excluirPaciente(id: string) {
    const confirmou = window.confirm('Deseja realmente excluir esse paciente?')

    if (!confirmou) return

    const novaLista = listaPacientes.filter((paciente) => paciente.id !== id)
    setListaPacientes(novaLista)

    if (idEditando === id) {
      limparCampos()
    }
  }

  const pacientesFiltrados = listaPacientes.filter((paciente) => {
    const texto = `${paciente.nome} ${paciente.telefone} ${paciente.procedimento} ${paciente.status}`.toLowerCase()
    return texto.includes(pesquisa.toLowerCase())
  })

  return (
    <div className="pagina">
      <header className="topo">
        <div>
          <span className="mini-titulo">Clínica odontológica</span>
          <h1>OdontoCare</h1>
          <p>
            Sistema simples para cadastrar pacientes, organizar consultas e manter tudo salvo no navegador.
          </p>
        </div>

        <div className="caixa-info">
          <strong>{listaPacientes.length}</strong>
          <span>pacientes cadastrados</span>
        </div>
      </header>

      <main className="conteudo">
        <section className="bloco bloco-formulario">
          <h2>{idEditando ? 'Editar paciente' : 'Novo paciente'}</h2>

          <form onSubmit={salvarPaciente} className="formulario">
            <div className="campo">
              <label htmlFor="nome">Nome</label>
              <input
                id="nome"
                name="nome"
                type="text"
                placeholder="Digite o nome do paciente"
                value={dadosForm.nome}
                onChange={mudarInput}
              />
            </div>

            <div className="linha">
              <div className="campo">
                <label htmlFor="idade">Idade</label>
                <input
                  id="idade"
                  name="idade"
                  type="number"
                  placeholder="Ex: 24"
                  value={dadosForm.idade}
                  onChange={mudarInput}
                />
              </div>

              <div className="campo">
                <label htmlFor="telefone">Telefone</label>
                <input
                  id="telefone"
                  name="telefone"
                  type="text"
                  placeholder="(00) 00000-0000"
                  value={dadosForm.telefone}
                  onChange={mudarInput}
                />
              </div>
            </div>

            <div className="campo">
              <label htmlFor="procedimento">Procedimento</label>
              <input
                id="procedimento"
                name="procedimento"
                type="text"
                placeholder="Limpeza, canal, aparelho..."
                value={dadosForm.procedimento}
                onChange={mudarInput}
              />
            </div>

            <div className="linha">
              <div className="campo">
                <label htmlFor="dataConsulta">Data da consulta</label>
                <input
                  id="dataConsulta"
                  name="dataConsulta"
                  type="date"
                  value={dadosForm.dataConsulta}
                  onChange={mudarInput}
                />
              </div>

              <div className="campo">
                <label htmlFor="status">Status</label>
                <select
                  id="status"
                  name="status"
                  value={dadosForm.status}
                  onChange={mudarInput}
                >
                  <option value="Agendada">Agendada</option>
                  <option value="Em andamento">Em andamento</option>
                  <option value="Concluída">Concluída</option>
                  <option value="Cancelada">Cancelada</option>
                </select>
              </div>
            </div>

            <div className="acoes-formulario">
              <button type="submit" className="btn btn-principal">
                {idEditando ? 'Salvar alterações' : 'Cadastrar'}
              </button>

              <button type="button" className="btn btn-secundario" onClick={limparCampos}>
                Limpar
              </button>
            </div>
          </form>
        </section>

        <section className="bloco bloco-lista">
          <div className="cabecalho-lista">
            <div>
              <h2>Pacientes</h2>
              <p>Pesquise, edite ou exclua os cadastros.</p>
            </div>

            <input
              type="text"
              placeholder="Pesquisar paciente..."
              value={pesquisa}
              onChange={(e) => setPesquisa(e.target.value)}
              className="campo-pesquisa"
            />
          </div>

          <div className="lista-cards">
            {pacientesFiltrados.length > 0 ? (
              pacientesFiltrados.map((paciente) => (
                <article className="card-paciente" key={paciente.id}>
                  <div className="card-topo">
                    <div>
                      <h3>{paciente.nome}</h3>
                      <span className={`status ${paciente.status.toLowerCase().replace(/\s/g, '-')}`}>
                        {paciente.status}
                      </span>
                    </div>
                  </div>

                  <div className="card-info">
                    <p><strong>Idade:</strong> {paciente.idade}</p>
                    <p><strong>Telefone:</strong> {paciente.telefone}</p>
                    <p><strong>Procedimento:</strong> {paciente.procedimento}</p>
                    <p><strong>Consulta:</strong> {paciente.dataConsulta}</p>
                  </div>

                  <div className="card-acoes">
                    <button className="btn-card editar" onClick={() => editarPaciente(paciente)}>
                      Editar
                    </button>
                    <button className="btn-card excluir" onClick={() => excluirPaciente(paciente.id)}>
                      Excluir
                    </button>
                  </div>
                </article>
              ))
            ) : (
              <div className="sem-resultados">
                <p>Nenhum paciente encontrado.</p>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  )
}

export default App