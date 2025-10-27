document.addEventListener('DOMContentLoaded', () => {
    const terminalBody = document.getElementById('terminalBody');
    
    const codigoParaExecutar = sessionStorage.getItem('codigoParaExecutar');

    if (!codigoParaExecutar) {
        terminalBody.innerHTML += '<p class="output">Erro: Nenhum código encontrado para execução.</p>';
        return;
    }

    simularExecucao(codigoParaExecutar);
    
    terminalBody.innerHTML += '<p class="prompt">Processo finalizado.</p>';

    function simularExecucao(codigo) {
       
        const printfRegex = /printf\s*\(\s*"((?:[^"\\]|\\.)*)"\s*\);/g;
        
        let match;
        let outputGerado = '';

        while ((match = printfRegex.exec(codigo)) !== null) {
            let textoCapturado = match[1];
            
            textoCapturado = textoCapturado.replace(/\\n/g, '<br>'); 
            textoCapturado = textoCapturado.replace(/\\t/g, '&nbsp;&nbsp;&nbsp;&nbsp;'); 

            outputGerado += textoCapturado;
        }

        if (outputGerado) {
            terminalBody.innerHTML += `<div class="output">${outputGerado}</div>`;
        } else {
             terminalBody.innerHTML += '<p class="output">(Nenhuma saída gerada por printf)</p>';
        }
    }
});