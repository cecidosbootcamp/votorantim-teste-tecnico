/*chamado pelo botão de Formulário Venda
cria a página e faz customizações*/
function cadVenda(){

    var campos = [
        {classe: "codCli", label: "Código do Cliente", id: "codCli"},
        {classe: "codProd", label: "Produto", id: "codProd"},
        {classe: "qntd", label: "Quantidade", id: "qntd"},
        {classe: "dataVenda", label: "Data da Venda", id: "dataVenda"},
        {classe: "totCompra", label: "Total Compra", id: "totCompra"}]
    criaPagina('Formulário de Venda',campos,'formVenda');
    totCompra.disabled = true;
    dataVenda.type = 'date'
    document.getElementById("main")
    .innerHTML +=`<div id="detalhesCompra"><button id="criaVendaBotao" type="button"
    onclick="criaVenda()">Criar/Atualizar Venda</button><div></form>
    <div id=tabela></div>`;

    consultarVenda()
}

//Cria cadastro no banco de dados
function criaVenda(){
    try{
    //Verifica se todos os campos estão preenchidos
    var campos=[codCli,codProd,qntd]

    for(let campo of campos){

        if(campo.value.trim()==""){
            alert("Todos os campos são obrigatórios.")
            return
        }
    }

    var qtdNum=parseInt(qntd.value)

    if(isNaN(qtdNum) || qtdNum<=0){
        alert("Quantidade inválida")
        return
    }

    var prod=db.exec(`SELECT valor FROM produto WHERE cod='${codProd.value}'`)

    if(!prod.length){
        alert("Produto não existe")
        return
    }

    var cli=db.exec(`SELECT id, cep FROM usuario WHERE id=${codCli.value}`)

    var cidade=""

    if(!cli.length){
        alert("Cliente não existe")
        return
    }
    else{

        var cep=cli[0].values[0][1]

        cidade=db.exec(`SELECT cidade FROM endereco
        WHERE cep='${cep}'`)
    }

    var valorUnit=prod[0].values[0][0]
    var total=valorUnit*qtdNum
    if (total>1000){
        document.getElementById('detalhesCompra').innerHTML += `<p style="color: green;">Compra com 15% de desconto!</p>`
        total = total*0.15
    }
    else if(cidade == 'Curitiba'){
        document.getElementById('detalhesCompra').innerHTML += `<p style="color: green;">Compra com 10% de desconto!</p>`
        total = total*0.1
    }
    else if(cidade == 'São Paulo'){
        document.getElementById('detalhesCompra').innerHTML += `<p style="color: green;">Compra com 5% de desconto!</p>`
        total = total*0.5
    }
    totCompra.value = total

    db.run(`
    INSERT INTO venda(cli,prod,qntd,data,total)
    VALUES(?,?,?,?,?)
    `,
    [codCli.value,codProd.value,
        qntd.value,dataVenda.value,total])
    
    salvarDB()
    consultarVenda()

    codCli.value = ""
    codProd.value = ""
    qntd.value = ""
    dataVenda.value = ""
    totCompra.value = ""
    
    let idV = db.exec(`SELECT idVenda
                    FROM venda
                    ORDER BY idVenda DESC
                    LIMIT 1`)

    for(var l of res[0].values){
        idV= l[0]
    }
    alert(`Venda efetuada! Código da venda: ${idV}`)
    }
    catch(e){
        alert("Houve um erro ao processar a requisição:"+e)
    }
}

var pagina=1
var porPagina=10

//Edita uma entrada da tabela ao ser clicado
function editarCadVenda(tr){

    codCli.value = tr.getElementsByTagName("td")[1].innerText
    codProd.value = tr.getElementsByTagName("td")[2].innerText
    qntd.value = tr.getElementsByTagName("td")[3].innerText
    dataVenda.value = tr.getElementsByTagName("td")[4].innerText
    totCompra.value = tr.getElementsByTagName("td")[5].innerText
    salvarDB()
    consultarVenda()
}

function deletarCadVenda(venda){
    var idVenda = venda.getElementsByTagName("td")[0].innerText
    if(confirm("Deseja excluir esta venda?")){
        db.run(`DELETE FROM venda WHERE idVenda = ${idVenda}`)
    }
    else{
        return
    }
    salvarDB()
    consultarVenda()
}

var pagina=1
var porPagina=10

function consultarVenda(){

    var filtro=""

    var offset=(pagina-1)*porPagina

    var query=`

    SELECT

    idVenda,
    cli,
    prod,
    qntd,
    data,
    total

    FROM venda

    LIMIT ${porPagina} OFFSET ${offset}`

    try{
        var res=db.exec(query)
        console.log("RES:",res)
    }catch(e){
        console.log("ERRO:",e)
    }

    var html=`<table border=1>

    <tr>
    <th>Cod Venda</th>
    <th>Cod Cliente</th>
    <th>Cod Produto</th>
    <th>Quantidade</th>
    <th>Data da Venda</th>
    <th>Valor Total</th>
    <th>Deletar</th>
    </tr>`
    var res=db.exec(query)
    
    if(res.length){
        for(var l of res[0].values){

            html+=`<tr onclick="editarCadVenda(this)">
            <td>${l[0]}</td>
            <td>${l[1]}</td>
            <td>${l[2]}</td>
            <td>${l[3]}</td>
            <td>${l[4]}</td>
            <td>${l[5]}</td>
            <td><button onclick="event.stopPropagation();
            deletarCadVenda(this.closest('tr'))">Deletar</button></td>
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
    consultarVenda();
}

function pagAnterior(){
    if(pagina>1){
        pagina--;
    }
    consultarVenda();
}