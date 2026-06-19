/*chamado pelo botão de cadastro de produto
cria a página e faz customizações*/
function cadProd(){

    var campos = [
        {classe: "cod", label: "Código", id: "cod"},
        {classe: "Nome", label: "Nome", id: "nome"},
        {classe: "desc", label: "Descrição", id: "desc"},
        {classe: "valor", label: "Valor", id: "valor"},
        {classe: "data", label: "Data do Cadastro", id: "data"}] 

    criaPagina('Cadastro de Produto',campos,'cadProd');

    data.type = "date";
        
    document.getElementById("main")
    .innerHTML +=`<button id= "criaProdBotao" type="button"
    onclick="criaProd()">Criar/Atualizar Cadastro</button></form>
    <div id="tabela"></div>`;

    consultarProd()
}

//Cria cadastro no banco de dados
function criaProd(){

    //Verifica se todos os campos estão preenchidos
    var campos=[cod,nome,desc,valor,data];
    for(let campo of campos){

        if(campo.value.trim() == ""){
            alert("Todos os campos são obrigatórios.");
        return;
        }
    }
    var valorNum=parseFloat(valor.value)

    if(isNaN(valorNum)){
        alert("Valor inválido")
        return
    }

    db.run(`INSERT INTO produto(cod,nome,descricao,valor,dataCadastro)
    VALUES(?,?,?,?,?)
    ON CONFLICT(cod) DO UPDATE SET
    nome=excluded.nome,
    descricao=excluded.descricao,
    valor=excluded.valor,
    dataCadastro=excluded.dataCadastro`,
    [cod.value,nome.value,
    desc.value,valorNum,data.value])

    salvarDB()

    alert(`Cadastro concluído! ID: ${cod.value}`)
    consultarProd()
    
}

var pagina=1
var porPagina=10

//Edita uma entrada da tabela ao ser clicado
function editarCadProd(tr){

    cod.value = tr.getElementsByTagName("td")[0].innerText
    nome.value = tr.getElementsByTagName("td")[1].innerText
    desc.value = tr.getElementsByTagName("td")[2].innerText
    valor.value = tr.getElementsByTagName("td")[3].innerText
    data.value = tr.getElementsByTagName("td")[4].innerText
    salvarDB()
    consultarProd()
}

function deletarCadProd(prod){
    var idProd = prod.getElementsByTagName("td")[0].innerText
    if(confirm("Deseja excluir este cliente?")){
        db.run(`DELETE FROM produto WHERE cod = ${idProd}`)
    }
    else{
        return
    }
    salvarDB()
    consultarProd()
}

var pagina=1
var porPagina=10

function consultarProd(){

    var filtro=""

    var offset=(pagina-1)*porPagina

    var query=`

    SELECT

    cod,
    nome,
    descricao,
    valor,
    dataCadastro

    FROM produto

    LIMIT ${porPagina} OFFSET ${offset}`

    try{
        var res=db.exec(query)
        console.log("RES:",res)
    }catch(e){
        console.log("ERRO:",e)
    }

    var html=`<table border=1>

    <tr>
    <th>Código</th>
    <th>Nome</th>
    <th>Descrição</th>
    <th>Valor</th>
    <th>Data de Cadastro</th>
    <th>Deletar</th>
    </tr>`

    var res=db.exec(query)
    
    if(res.length){
        for(var l of res[0].values){

            html+=`<tr onclick="editarCadProd(this)">
            <td>${l[0]}</td>
            <td>${l[1]}</td>
            <td>${l[2]}</td>
            <td>${l[3]}</td>
            <td>${l[4]}</td>
            <td><button onclick="event.stopPropagation();
            deletarCadProd(this.closest('tr'))">Deletar</button></td>
            </tr>`
        }
    }

    html+=`</table>
    <button onclick="pagAnterior()">←</button>
    ${pagina}
    <button onclick="proxPag()">→</button>`
    document.getElementById("tabela").innerHTML=html
}

function proxPag(){
    pagina++;
    consultarProd();
}

function pagAnterior(){
    if(pagina>1){
        pagina--;
    }
    consultarProd();
}