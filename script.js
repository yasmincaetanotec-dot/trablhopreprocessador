document.addEventListener('DOMContentLoaded', () => {
    const codeInput = document.getElementById('codeInput');
    const outputCode = document.getElementById('outputCode');
    const runButton = document.getElementById('runBtn');
    const inputTabsContainer = document.getElementById('inputTabsContainer');
    const outputTabsContainer = document.getElementById('outputTabsContainer');
    const executeLink = document.getElementById('execute-link');
    
    const inputLineNumbers = document.getElementById('inputLineNumbers');
    const outputLineNumbers = document.getElementById('outputLineNumbers');

    let files = [];
    let activeFileId = null;

    function updateLineNumbers(textAreaElem, lineNumbersElem) {
        const lineCount = textAreaElem.value.split('\n').length;
        const displayLines = Math.max(12, lineCount);
        
        lineNumbersElem.innerHTML = '';
        for (let i = 1; i <= displayLines; i++) {
            const span = document.createElement('span');
            span.textContent = i;
            lineNumbersElem.appendChild(span);
        }
    }

    function renderTabs() {
        const addBtn = inputTabsContainer.querySelector('.add-tab-btn');
        const currentInputTabs = inputTabsContainer.querySelectorAll('.tab');
        currentInputTabs.forEach(tab => tab.remove());
        outputTabsContainer.innerHTML = '';

        files.forEach(file => {
            const inputTab = createTabElement(file, true);
            if (addBtn) {
                inputTabsContainer.insertBefore(inputTab, addBtn);
            } else {
                inputTabsContainer.appendChild(inputTab);
            }
            const outputTab = createTabElement(file, false);
            outputTabsContainer.appendChild(outputTab);
        });
    }

    function createTabElement(file, isInteractive = true) {
        const tab = document.createElement('div');
        tab.className = `tab ${file.id === activeFileId ? 'active' : ''}`;
        tab.dataset.fileId = file.id;
        const nameSpan = document.createElement('span');
        nameSpan.className = 'tab-name';
        nameSpan.textContent = file.name;
        tab.appendChild(nameSpan);
        if (isInteractive) {
            const closeBtn = document.createElement('span');
            closeBtn.className = 'close-tab-btn';
            closeBtn.innerHTML = '<i class="fas fa-times"></i>';
            tab.appendChild(closeBtn);
        }
        return tab;
    }

    function addTab() {
        saveCurrentFileContent();
        const newFile = { id: Date.now(), name: `arquivo${files.length + 1}.c`, content: '' };
        files.push(newFile);
        switchToTab(newFile.id);
    }

    function removeTab(fileIdToRemove) {
        if (files.length <= 1) return;
        const indexToRemove = files.findIndex(f => f.id === fileIdToRemove);
        files = files.filter(f => f.id !== fileIdToRemove);
        if (activeFileId === fileIdToRemove) {
            const newActiveIndex = Math.max(0, indexToRemove - 1);
            switchToTab(files[newActiveIndex].id);
        } else {
            renderTabs();
        }
    }

    function switchToTab(fileId) {
        saveCurrentFileContent();
        activeFileId = fileId;
        const activeFile = files.find(f => f.id === activeFileId);
        if (activeFile) {
            codeInput.value = activeFile.content;
        }
        outputCode.value = '';
        renderTabs();
        updateLineNumbers(codeInput, inputLineNumbers);
        updateLineNumbers(outputCode, outputLineNumbers);
    }

    function saveCurrentFileContent() {
        if (!activeFileId) return;
        const activeFile = files.find(f => f.id === activeFileId);
        if (activeFile) {
            activeFile.content = codeInput.value;
        }
    }
    
    function startRename(tabElement, nameSpan) {
        const fileId = Number(tabElement.dataset.fileId);
        const oldName = nameSpan.textContent;
        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'tab-rename-input';
        input.value = oldName;
        nameSpan.replaceWith(input);
        input.focus();
        input.select();
        const finishRename = () => {
            const newName = input.value.trim() || oldName;
            const file = files.find(f => f.id === fileId);
            if (file) { file.name = newName; }
            renderTabs();
        };
        input.addEventListener('blur', finishRename);
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') { input.blur(); } 
            else if (e.key === 'Escape') { input.value = oldName; input.blur(); }
        });
    }

    function expansaoInclude(codigo, jaIncluidos = new Set()) {
        const linhas = codigo.split('\n');
        const resultado = [];
        const includeRegex = /#include\s+"([^"]+)"/; 
        for (const linha of linhas) {
            const match = linha.match(includeRegex);
            
            if (match) {
                const nomeArquivo = match[1];
                
                if (jaIncluidos.has(nomeArquivo)) {
                    resultado.push(`// Aviso: Inclusão cíclica de "${nomeArquivo}" prevenida.`);
                    continue; // Pula este include
                }

                const fileToInclude = files.find(f => f.name === nomeArquivo);

                if (fileToInclude) {
                    const novosJaIncluidos = new Set(jaIncluidos);
                    novosJaIncluidos.add(nomeArquivo);
                    
                    resultado.push(expansaoInclude(fileToInclude.content, novosJaIncluidos));
                } else {
                    resultado.push(linha); 
                    console.warn(`Aviso: Arquivo "${nomeArquivo}" não encontrado nas abas.`);
                }
            } else {
                resultado.push(linha);
            }
        }
        return resultado.join('\n');
    }

    function remocaoComentario(codigo) {
        let resultado = '', emComentarioDeBloco = false, emComentarioDeLinha = false, emString = false, emChar = false;
        for (let i = 0; i < codigo.length; i++) {
            const charAtual = codigo[i], charProximo = codigo[i + 1];
            if (!emComentarioDeBloco && !emComentarioDeLinha) {
                if (charAtual === '"' && codigo[i - 1] !== '\\') emString = !emString;
                if (charAtual === "'" && codigo[i - 1] !== '\\') emChar = !emChar;
            }
            if (emString || emChar) { resultado += charAtual; continue; }
            if (emComentarioDeLinha) { if (charAtual === '\n') { emComentarioDeLinha = false; } continue; }
            if (emComentarioDeBloco) { if (charAtual === '*' && charProximo === '/') { emComentarioDeBloco = false; i++; } continue; }
            if (charAtual === '/' && charProximo === '/') { emComentarioDeLinha = true; i++; } 
            else if (charAtual === '/' && charProximo === '*') { emComentarioDeBloco = true; i++; } 
            else { resultado += charAtual; }
        }
        return resultado;
    }

    function expansaoDefine(codigo) {
        const linhas = codigo.split('\n'), defines = [], codigoSemDefine = [];
        const defineFuncRegex = /#define\s+([a-zA-Z0-9_]+)\(([^)]*)\)\s*(.*)/;
        const defineSimpleRegex = /#define\s+([a-zA-Z0-9_]+)\s+(.+)/;
        for (const linha of linhas) {
            const funcMatch = linha.match(defineFuncRegex);
            const simpleMatch = linha.match(defineSimpleRegex);
            if (funcMatch) { defines.push({ name: funcMatch[1], args: funcMatch[2].split(',').map(a => a.trim()), body: funcMatch[3].trim(), isFunctionLike: true }); } 
            else if (simpleMatch) { defines.push({ name: simpleMatch[1], args: [], body: simpleMatch[2].trim(), isFunctionLike: false }); } 
            else { codigoSemDefine.push(linha); }
        }
        let resultado = codigoSemDefine.join('\n');
        for (let pass = 0; pass < 5; pass++) {
            for (const def of defines) {
                if (def.isFunctionLike) {
                    const invokeRegex = new RegExp(`\\b${def.name}\\s*\\(([^)]*)\\)`, 'g');
                    resultado = resultado.replace(invokeRegex, (match, capturedArgs) => {
                        const passedValues = capturedArgs.split(',').map(v => v.trim());
                        if (passedValues.length !== def.args.length) return match;
                        let expandedBody = def.body;
                        for (let i = 0; i < def.args.length; i++) {
                            const argRegex = new RegExp(`\\b${def.args[i]}\\b`, 'g');
                            expandedBody = expandedBody.replace(argRegex, passedValues[i]);
                        }
                        return expandedBody;
                    });
                } else {
                    const constRegex = new RegExp('\\b' + def.name + '\\b', 'g');
                    resultado = resultado.replace(constRegex, def.body);
                }
            }
        }
        return resultado;
    }
    
    function minificarParaLinhaUnica(codigo) {
        let linhaUnica = codigo.replace(/[\r\n\t]+/g, ' ');
        let semEspacosExtras = linhaUnica.replace(/\s*([;{}()=+-/*,<>!])\s*/g, '$1');
        let espacosSimples = semEspacosExtras.replace(/\s\s+/g, ' ');
        return espacosSimples.trim();
    }

    
    inputTabsContainer.addEventListener('click', (e) => {
        const addBtn = e.target.closest('.add-tab-btn');
        const closeBtn = e.target.closest('.close-tab-btn');
        const tab = e.target.closest('.tab');
        if (addBtn) { addTab(); }
        else if (closeBtn) { removeTab(Number(closeBtn.parentElement.dataset.fileId)); }
        else if (tab) { 
            saveCurrentFileContent(); 
            switchToTab(Number(tab.dataset.fileId)); }
    });

    inputTabsContainer.addEventListener('dblclick', (e) => {
        const nameSpan = e.target.closest('.tab-name');
        if (nameSpan) { startRename(nameSpan.parentElement, nameSpan); }
    });

    codeInput.addEventListener('input', () => {
        saveCurrentFileContent();
        updateLineNumbers(codeInput, inputLineNumbers);
    });
    runButton.addEventListener('click', () => { 
        saveCurrentFileContent();
        const activeFile = files.find(f => f.id === activeFileId);
        if (!activeFile) return;
        const codigoOriginal = activeFile.content;
        const linhas = codigoOriginal.split('\n');
        const includesDeSistema = [], outrasLinhas = [];
        const regexIncludeSistema = /^\s*#include\s*<[^>]+>\s*$/;
        for (const linha of linhas) {
            if (regexIncludeSistema.test(linha)) { includesDeSistema.push(linha.trim()); } 
            else { outrasLinhas.push(linha); }
        }
        let codigoParaProcessar = outrasLinhas.join('\n');
        codigoParaProcessar = expansaoInclude(codigoParaProcessar, new Set());
        
        codigoParaProcessar = remocaoComentario(codigoParaProcessar);
        codigoParaProcessar = expansaoDefine(codigoParaProcessar);
        
        const codigoMinificado = minificarParaLinhaUnica(codigoParaProcessar);
        let resultadoFinal = '';
        if (includesDeSistema.length > 0) {
            resultadoFinal += includesDeSistema.join('\n') + '\n';
        }
        resultadoFinal += codigoMinificado;
        outputCode.value = resultadoFinal;
        
        updateLineNumbers(outputCode, outputLineNumbers);
    });

    executeLink.addEventListener('click', (event) => {
        event.preventDefault();
        const codigoPreProcessado = outputCode.value;
        if (!codigoPreProcessado) {
            alert("Não há código pré-processado para executar!");
            return;
        }
        sessionStorage.setItem('codigoParaExecutar', codigoPreProcessado);
        window.open('executar.html', '_blank');
    });

    function initialize() {
        // Cria um único arquivo inicial, com conteúdo vazio
        const initialFile = { id: Date.now(), name: 'main.c', content: '' };
        
        files.push(initialFile);
        activeFileId = files[0].id;
        switchToTab(activeFileId);
    }
    
    initialize();
});