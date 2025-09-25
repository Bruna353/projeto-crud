// A função de inicialização é executada quando a página é carregada
document.addEventListener('DOMContentLoaded', () => {
    // Verifica se o array de produtos já existe no localStorage
    // Se não existir, inicializa um array vazio
    if (!localStorage.getItem('produtos')) {
        localStorage.setItem('produtos', JSON.stringify([]));
    }

    const formCadastro = document.getElementById('form-cadastro');
    const tabelaProdutosBody = document.querySelector('#tabela-produtos tbody');
    const semProdutosMsg = document.getElementById('sem-produtos');

    // Lida com o formulário de cadastro na página `cadastro_produto.html`
    if (formCadastro) {
        formCadastro.addEventListener('submit', (event) => {
            event.preventDefault();

            const nome = document.getElementById('nome').value;
            const preco = parseFloat(document.getElementById('preco').value);
            const categoria = document.getElementById('categoria').value;
            const origem = document.getElementById('origem').value;
            const lote = document.getElementById('lote').value;
            const validade = document.getElementById('validade').value;

            const novoProduto = {
                id: Date.now(), // Um ID único para cada produto
                nome,
                preco,
                categoria,
                origem,
                lote,
                validade
            };

            adicionarProduto(novoProduto);
            formCadastro.reset();
            alert('Produto cadastrado com sucesso!');
        });
    }

    // Lida com a lista de produtos na página `lista_produtos.html`
    if (tabelaProdutosBody) {
        carregarTabela();
        tabelaProdutosBody.addEventListener('click', (event) => {
            const target = event.target;
            const row = target.closest('tr');
            if (!row) return;

            const produtoId = parseInt(row.dataset.id);

            // Delega a ação para o botão correto
            if (target.classList.contains('btn-excluir')) {
                excluirProduto(produtoId);
            } else if (target.classList.contains('btn-editar')) {
                habilitarEdicao(row, produtoId);
            } else if (target.classList.contains('btn-salvar')) {
                salvarEdicao(row, produtoId);
            } else if (target.classList.contains('btn-cancelar')) {
                cancelarEdicao(row, produtoId);
            }
        });
    }

    // --- Funções de Manipulação do Array ---

    // Adiciona um novo produto ao array e salva no localStorage
    function adicionarProduto(produto) {
        const produtos = getProdutos();
        produtos.push(produto);
        salvarProdutos(produtos);
    }

    // Retorna o array de produtos do localStorage
    function getProdutos() {
        return JSON.parse(localStorage.getItem('produtos')) || [];
    }

    // Salva o array de produtos no localStorage
    function salvarProdutos(produtos) {
        localStorage.setItem('produtos', JSON.stringify(produtos));
    }

    // --- Funções para a Tabela ---

    // Carrega e renderiza a tabela de produtos
    function carregarTabela() {
        const produtos = getProdutos();
        tabelaProdutosBody.innerHTML = ''; // Limpa o conteúdo da tabela

        if (produtos.length === 0) {
            semProdutosMsg.style.display = 'block';
            tabelaProdutosBody.style.display = 'none';
        } else {
            semProdutosMsg.style.display = 'none';
            tabelaProdutosBody.style.display = 'table-row-group';
            produtos.forEach(produto => {
                const tr = document.createElement('tr');
                tr.dataset.id = produto.id;
                tr.innerHTML = `
                    <td data-label="Nome">${produto.nome}</td>
                    <td data-label="Preço">R$ ${produto.preco.toFixed(2)}</td>
                    <td data-label="Categoria">${produto.categoria}</td>
                    <td data-label="Origem">${produto.origem}</td>
                    <td data-label="Lote">${produto.lote}</td>
                    <td data-label="Validade">${produto.validade}</td>
                    <td data-label="Ações">
                        <div class="acao-botoes">
                            <button class="btn-acao btn-editar">Editar</button>
                            <button class="btn-acao btn-excluir">Excluir</button>
                        </div>
                    </td>
                `;
                tabelaProdutosBody.appendChild(tr);
            });
        }
    }

    // Exclui um produto do array e recarrega a tabela
    function excluirProduto(id) {
        if (confirm('Tem certeza que deseja excluir este produto?')) {
            let produtos = getProdutos();
            produtos = produtos.filter(p => p.id !== id);
            salvarProdutos(produtos);
            carregarTabela();
        }
    }

    // Habilita a edição direta na linha da tabela
    function habilitarEdicao(row, id) {
        const produto = getProdutos().find(p => p.id === id);
        if (!produto) return;

        const campos = ['nome', 'preco', 'categoria', 'origem', 'lote', 'validade'];
        const cells = row.querySelectorAll('td');

        campos.forEach((campo, index) => {
            if (campo === 'preco') {
                 // Converte o valor do preço para um formato numérico para edição
                cells[index].innerHTML = `<input type="number" value="${produto[campo]}" step="0.01">`;
            } else if (campo === 'validade') {
                 // Garante que o input seja do tipo 'date'
                cells[index].innerHTML = `<input type="date" value="${produto[campo]}">`;
            }
             else {
                cells[index].innerHTML = `<input type="text" value="${produto[campo]}">`;
            }
        });

        // Troca os botões de Ação para Salvar e Cancelar
        const acoesCell = cells[cells.length - 1];
        acoesCell.innerHTML = `
            <div class="acao-botoes">
                <button class="btn-acao btn-salvar">Salvar</button>
                <button class="btn-acao btn-cancelar">Cancelar</button>
            </div>
        `;
    }

    // Salva as alterações feitas na linha da tabela
    function salvarEdicao(row, id) {
        const inputs = row.querySelectorAll('input');
        const produtos = getProdutos();
        const produtoIndex = produtos.findIndex(p => p.id === id);

        if (produtoIndex !== -1) {
            produtos[produtoIndex].nome = inputs[0].value;
            produtos[produtoIndex].preco = parseFloat(inputs[1].value);
            produtos[produtoIndex].categoria = inputs[2].value;
            produtos[produtoIndex].origem = inputs[3].value;
            produtos[produtoIndex].lote = inputs[4].value;
            produtos[produtoIndex].validade = inputs[5].value;

            salvarProdutos(produtos);
            carregarTabela(); // Recarrega a tabela para refletir as mudanças
        }
    }

    // Cancela a edição e retorna a linha ao estado original
    function cancelarEdicao(row, id) {
        // Simplesmente recarrega a tabela.
        // É a forma mais fácil de "cancelar" e desfazer as mudanças na interface.
        carregarTabela(); 
    }
});