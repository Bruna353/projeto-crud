document.addEventListener('DOMContentLoaded', () => {

    if (!localStorage.getItem('produtos')) {
        localStorage.setItem('produtos', JSON.stringify([]));
    }

    const formCadastro = document.getElementById('form-cadastro');
    const tabelaProdutosBody = document.querySelector('#tabela-produtos tbody');
    const semProdutosMsg = document.getElementById('sem-produtos');
    const tabelaProdutos = document.getElementById('tabela-produtos');

    function getProdutos() {
        return JSON.parse(localStorage.getItem('produtos')) || [];
    }

    function salvarProdutos(produtos) {
        localStorage.setItem('produtos', JSON.stringify(produtos));
    }

    if (formCadastro) {
        formCadastro.addEventListener('submit', (event) => {
            event.preventDefault();

            const nome = document.getElementById('nome').value;
            const preco = parseFloat(document.getElementById('preco').value).toFixed(2); 
            const categoria = document.getElementById('categoria').value;
            const origem = document.getElementById('origem').value;
            const lote = document.getElementById('lote').value;
            const validade = document.getElementById('validade').value;

            const novoProduto = {
                id: Date.now(),
                nome,
                preco: parseFloat(preco),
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
    
    function adicionarProduto(produto) {
        const produtos = getProdutos();
        produtos.push(produto);
        salvarProdutos(produtos);
    }

    function excluirProduto(id) {
        if (confirm('Tem certeza que deseja excluir este produto?')) {
            let produtos = getProdutos();
            produtos = produtos.filter(p => p.id !== id);
            salvarProdutos(produtos);
            carregarTabela(); 
        }
    }
    
    function habilitarEdicao(row, produtoId) {
        row.classList.add('bg-yellow-50');
        
        const cells = row.querySelectorAll('td:not(:last-child)');
        const produto = getProdutos().find(p => p.id === produtoId);
        if (!produto) return;

        const fieldMap = ['nome', 'preco', 'categoria', 'origem', 'lote', 'validade'];
        
        cells.forEach((cell, index) => {
            const fieldName = fieldMap[index];
            let value = produto[fieldName];
            let inputType = 'text';

            if (fieldName === 'preco') {
                inputType = 'number';
                value = produto.preco; 
            } else if (fieldName === 'validade') {
                inputType = 'date';
            }

            cell.innerHTML = `
                <input type="${inputType}" value="${value}" 
                       data-field="${fieldName}"
                       class="w-full px-2 py-1 border border-blue-300 rounded focus:ring-blue-500 focus:border-blue-500 text-sm">
            `;
        });

        const acoesCell = row.querySelector('td:last-child .acao-botoes');
        acoesCell.innerHTML = `
            <button class="btn-acao btn-salvar text-green-600 hover:text-green-800 mx-1">Salvar</button>
            <button class="btn-acao btn-cancelar text-red-600 hover:text-red-800 mx-1">Cancelar</button>
        `;
    }
    
    function salvarEdicao(row, produtoId) {
        const cells = row.querySelectorAll('td:not(:last-child)');
        const produtos = getProdutos();
        const produtoIndex = produtos.findIndex(p => p.id === produtoId);

        if (produtoIndex === -1) return;

        let dadosAtualizados = {};
        
        cells.forEach(cell => {
            const input = cell.querySelector('input');
            if (input) {
                const field = input.dataset.field;
                let value = input.value;

                if (field === 'preco') {
                    value = parseFloat(value) || 0;
                }
                
                dadosAtualizados[field] = value;
            }
        });
        
        produtos[produtoIndex] = { ...produtos[produtoIndex], ...dadosAtualizados };
        salvarProdutos(produtos);
        
        carregarTabela();
    }

    function cancelarEdicao(row, produtoId) {
        carregarTabela();
    }
    
    function carregarTabela() {
        if (!tabelaProdutosBody) return;

        const produtos = getProdutos();
        tabelaProdutosBody.innerHTML = ''; 

        if (produtos.length === 0) {
            if (semProdutosMsg) semProdutosMsg.style.display = 'block';
            if (tabelaProdutos) tabelaProdutos.classList.add('hidden');
        } else {
            if (semProdutosMsg) semProdutosMsg.style.display = 'none';
            if (tabelaProdutos) tabelaProdutos.classList.remove('hidden');

            produtos.forEach(produto => {
                const tr = document.createElement('tr');
                tr.dataset.id = produto.id;
                tr.classList.add('hover:bg-gray-50', 'transition', 'duration-100');

                tr.innerHTML = `
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">${produto.nome}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">R$ ${parseFloat(produto.preco).toFixed(2)}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${produto.categoria}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 hidden sm:table-cell">${produto.origem}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 hidden md:table-cell">${produto.lote}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm ${isValidadeProxima(produto.validade) ? 'text-red-500 font-semibold' : 'text-gray-500'}">${produto.validade}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                        <div class="acao-botoes">
                            <button class="btn-acao btn-editar text-indigo-600 hover:text-indigo-900 mx-1">Editar</button>
                            <button class="btn-acao btn-excluir text-red-600 hover:text-red-900 mx-1">Excluir</button>
                        </div>
                    </td>
                `;
                tabelaProdutosBody.appendChild(tr);
            });
        }
    }
    
    function isValidadeProxima(dataValidade) {
        const hoje = new Date();
        const validade = new Date(dataValidade);
        const diferencaDias = (validade - hoje) / (1000 * 60 * 60 * 24);
        return diferencaDias <= 30 && diferencaDias > 0;
    }

    if (tabelaProdutosBody) {
        carregarTabela(); 
        
        tabelaProdutosBody.addEventListener('click', (event) => {
            const target = event.target;
            const row = target.closest('tr'); 
            if (!row) return;

            const produtoId = parseInt(row.dataset.id);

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

});