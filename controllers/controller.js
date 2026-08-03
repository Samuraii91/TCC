import Produto from '../models/Produto.js'
import Categoria from '../models/Categoria.js'
import Servico from '../models/Servico.js'
import Entrega from '../models/Entrega.js'

export default class Controller {
  siteIndex = async (req, res) => {
    try {
      const categorias = await Categoria.find()
      const produtos = await Produto.find().populate('categoria')

      res.render('site/index', { categorias, produtos })
    } catch (erro) {
      console.log(erro)
      res.status(500).send('Erro ao carregar a página')
    }
  }

  // 🔹 Exibe a tela de senha da área administrativa
  adminPage = (req, res) => {
    res.render('site/admin', { erro: null })
  }

  // 🔹 Verifica a senha fixa e, se correta, leva para a tela de login já existente
  adminLogin = (req, res) => {
    const { senha } = req.body

    if (senha === 'admin1502') {
      return res.redirect('/login')
    }

    res.render('site/admin', { erro: 'Senha incorreta!' })
  }

  // 🔹 Painel administrativo com indicadores gerais
  dashboardPage = async (req, res) => {
    try {
      const [
        totalProdutos,
        totalCategorias,
        totalServicos,
        totalEntregas,
        entregasPendentes,
        produtosBaixoEstoque,
        ultimasEntregas
      ] = await Promise.all([
        Produto.countDocuments(),
        Categoria.countDocuments(),
        Servico.countDocuments(),
        Entrega.countDocuments(),
        Entrega.countDocuments({ status: 'Pendente' }),
        Produto.countDocuments({ quantidade: { $lte: 5 } }),
        Entrega.find().populate('produto').sort({ data: -1 }).limit(5)
      ])

      res.render('dashboard', {
        usuarioNome: req.session.usuario ? req.session.usuario.nome : null,
        totalProdutos,
        totalCategorias,
        totalServicos,
        totalEntregas,
        entregasPendentes,
        produtosBaixoEstoque,
        ultimasEntregas
      })
    } catch (erro) {
      console.log(erro)
      res.status(500).send('Erro ao carregar o painel administrativo')
    }
  }
}
