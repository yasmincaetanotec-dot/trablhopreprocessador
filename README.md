# Pré-processador da Linguagem C (Trabalho 01)

> Trabalho 01 da disciplina Paradigmas de Programação
> Professor: Bazilio
> Grupo: Carol, Leticia Urbano e Yasmin Caetano

Este projeto é um simulador de um pré-processador da linguagem C, desenvolvido inteiramente com HTML, CSS e JavaScript. A aplicação permite que o usuário escreva código C em um editor com abas, processe esse código (removendo comentários, expandindo macros e includes) e, em seguida, simule sua execução em um terminal falso.

## ✨ Funcionalidades

* **Editor** 
* **Expansão de Includes**
* **Separação de Includes de Sistema**
* **Expansão de Macros**
* * **Remoção de Comentários**
* **Minificação** 
* **Simulador de Execução**

## 🚀 Como Usar

1.  **Abra o `index.html`** no seu navegador.
2.  **Escreva seu código C** na aba principal (`main.c`).
3.  **Adicione novos arquivos:** Clique no botão `+` para criar novas abas (ex: `meu_header.h`).
4.  **Referencie os arquivos:** Use `#include "meu_header.h"` no seu `main.c` para incluir o código da outra aba.
5.  **Pré-processe:** Clique no botão de "Play" (▶) no centro. O código processado aparecerá na caixa à direita.
6.  **Simule a Execução:** Clique no link "Deseja executar?..." abaixo da caixa de saída. Uma nova aba simulará o terminal.

## ⚠️ Limitações da Execução

A tela de "Execução" (`executar.html`) **não é um compilador C**. É uma simulação.

Ela **não** entende variáveis, formatação (`%d`, `%s`), lógica de programação ou qualquer outra função além do `printf`.

## 📁 Arquivos do Projeto

* `index.html`: A página principal da aplicação, contendo os editores de entrada e saída.
* `style.css`: Arquivo de estilo para o `index.html`.
* `script.js`: O cérebro do projeto. Contém toda a lógica para:
    * Gerenciamento das abas (criar, remover, renomear).
    * `expansaoInclude()`: Expansão de includes locais (entre abas).
    * `remocaoComentario()`: Remoção de comentários.
    * `expansaoDefine()`: Expansão de macros.
    * `minificarParaLinhaUnica()`: Limpeza do código final.
* `executar.html`: A página que simula o terminal de execução.
* `executar.css`: Estilos para o terminal simulado.
* `executar.js`: Script que lê o código e simula a saída do `printf`.
