/*chamado pelo botão de cadastro cliente
cria a página e faz customizações*/
function cadCli(){

    var campos = [
        {classe: "nome", label: "Nome", id: "nome"},
        {classe: "sobrenome", label: "Sobrenome", id: "sobrenome"},
        {classe: "nasc", label: "Data de Nascimento", id: "nasc"},
        {classe: "telefone", label: "Telefone", id: "telefone"},
        {classe: "email", label: "Email", id: "email"},
        {classe: "cep", label: "CEP", id: "cep"},
        {classe: "rua", label: "Rua", id: "rua"},
        {classe: "bairro", label: "Bairro", id: "bairro"},
        {classe: "cidade", label: "Cidade", id: "cidade"},
        {classe: "estado", label: "Estado", id: "estado"}] 

    //cria dinamicamente o form 
    criaPagina('Cadastro de Cliente',campos,'formCli')

    //Ajusta singularidades da página
    document.getElementsByClassName("cep")[0]
    .innerHTML+=`<button id="cepBotao" type="button"
    onclick="buscarCep()">Buscar CEP</button></div>`;
    nasc.type = "date";
    rua.disabled = true;
    bairro.disabled = true;
    cidade.disabled = true; 
    estado.disabled = true;

    //botão de criar cadastro e tabela
    document.getElementById("main")
    .innerHTML +=`<button id="criaCliBotao" type="button"
    onclick="criaCadCliente()">Criar/Atualizar Cadastro</button></br></form>
    <select id="filtroAno">
    <option value="">Todos</option>
    <option value="2026">2026</option>
    <option value="2026">2025</option>
    <option value="2026">2024</option>
    <option value="2026">2023</option>
    </select>

    <select id="filtroMes">
    <option value="">Todos</option>
    <option value="01">Jan</option>
    <option value="02">Fev</option>
    <option value="03">Mar</option>
    <option value="04">Abr</option>
    <option value="05">Mai</option>
    <option value="06">Jun</option>
    <option value="07">Jul</option>
    <option value="08">Ago</option>
    <option value="09">Set</option>
    <option value="10">Out</option>
    <option value="11">Nov</option>
    <option value="12">Dez</option>
    </select>

    <select id="ordenar">
    <option value="asc">Asc</option>
    <option value="desc">Desc</option>
    </select>

    <button onclick="consultarCli()">
    Filtrar e Ordenar
    </button>
    <div id="tabela"></div>`;
    
    /*Adiciona um Event Listener para que o botão do CEP pesquise
    apertando Enter*/
    document .getElementById("cep")
    .addEventListener(
        "keydown",
        e=>{if(e.key=="Enter"){
        e.preventDefault()
        buscarCep()}});
    
    consultarCli();
}
/*Busca o CEP na api, preenche o formulario se houver um endereço válido
Avisa se não houver*/
async function buscarCep(){
    var cep=document.getElementById("cep").value

    var req= await fetch(`https://brasilapi.com.br/api/cep/v2/${cep}`)
    
    //Trata respostas diferentes da API
    switch(req.status){

    case 200:
        var data = await req.json()
        rua.value = data.street
        bairro.value = data.neighborhood
        cidade.value = data.city
        estado.value = data.state
        break
    case 400:
        alert("CEP mal formatado. Utilize apenas números e hífens. Ex: 00000-000")
        break
    case 404:
        alert("CEP não localizado. Verifique e tente novamente")
        break
    case 500:
        alert("Houve um erro interno ao processar a requisição. Aguarde e tente novamente")
        break
    default:
        alert("Resposta não documentada: "+req.status)
        break
    }
}

//Cria cadastro no banco de dados
function criaCadCliente(){

    var campos=[nome,sobrenome,nasc,telefone,
    email,cep,rua,bairro,cidade,estado]

    //Verifica se todos os campos estão preenchidos
    for(let campo of campos){

        if(campo.value.trim() == ""){
            alert("Todos os campos são obrigatórios.")
        return
        }
    }

    //Verifica se é um email válido
    const emailRegex=/^\S+@\S+\.\S+$/
    if(!emailRegex.test(email.value)){
        alert("Email inválido")
        return
    }

    //Verifica se é um telefone válido
    const telefoneRegex=/^\(?\d{2}\)?\s?\d{4,5}-?\d{4}$/
    if(!telefoneRegex.test(telefone.value)){
        alert("Telefone inválido, lembre-se do código de área.")
        return
    }

    try{
        db.run(`INSERT INTO endereco
        VALUES(?,?,?,?,?)`,
        [cep.value, rua.value,bairro.value,
        cidade.value, estado.value]);
    }
    catch(e){ console.log('já existe, erro:'+e)
    }
    
    db.run(`INSERT INTO usuario(nome, sobrenome, nasc, 
        telefone, email, cep)
    VALUES(?,?,?,?,?,?)
    ON CONFLICT(email) DO UPDATE SET
    nome=excluded.nome,
    sobrenome=excluded.sobrenome,
    nasc=excluded.nasc,
    telefone=excluded.telefone,
    cep=excluded.cep
    `,
        [nome.value,sobrenome.value,
    nasc.value,telefone.value,email.value,cep.value])
    salvarDB(); 
    consultarCli();

    let idCli = db.exec(`SELECT id
                FROM usuario
                ORDER BY id DESC
                LIMIT 1`)
    for(var l of idCli[0].values){
        idCli= l[0]
    }
    
    alert(`Cadastro concluído! ID: ${idCli}`)
}

var pagina=1
var porPagina=10

//Edita uma entrada da tabela ao ser clicado
function editarCadCli(tr){

    var email_tabela=tr.getElementsByTagName("td")[3].innerText

    //Como o nome na tabela fica junto com sobrenome, 
    //em caso de nomes compostos teria que confirmar na db
    //então resolvi fazer uma nova consulta pra garantir
    var query=`SELECT

    usuario.nome,
    usuario.sobrenome,
    usuario.telefone,
    usuario.email,
    usuario.nasc,
    usuario.cep

    FROM usuario WHERE usuario.email = '${email_tabela}' LIMIT 1`

    var res = db.exec(query)

    for(var l of res[0].values){
        nome.value = l[0]
        sobrenome.value = l[1]
        telefone.value = l[2]
        email.value = l[3]
        nasc.value = l[4]
        cep.value = l[5]
        rua.value = ""
        bairro.value = ""
        cidade.value = ""
        estado.value = ""
    }
    salvarDB()
}

//Confirma com usuário e deleta cliente do banco
function deletarCadCli(cliente){
    var idCli = cliente.getElementsByTagName("td")[0].innerText
    if(confirm("Deseja excluir este cliente?")){
        db.run(`DELETE FROM usuario WHERE id = ${idCli}`)
    }
    else{
        return
    }
    salvarDB()
    consultarCli()
}


//Atualiza Tabela
function consultarCli(){

    var ano=document.getElementById("filtroAno")?.value ?? ""
    var mes=document.getElementById("filtroMes")?.value ?? ""
    var ordenar=(document.getElementById("ordenar")?.value ?? "ASC").toUpperCase()

    if(ordenar!="ASC" && ordenar!="DESC") ordenar="ASC"
    var filtro=""

    if(ano){
        filtro+=` AND substr(usuario.nasc,1,4)='${ano}'`
    }

    if(mes){
        filtro+=` AND substr(usuario.nasc,6,2)='${mes}'`
    }

    var offset=(pagina-1)*porPagina

    var query=`SELECT

    usuario.id,
    usuario.nome,
    usuario.sobrenome,
    usuario.telefone,
    usuario.email,
    usuario.nasc,
    usuario.cep,
    endereco.cidade,
    venda.idVenda,
    venda.data,
    venda.total

    FROM usuario

    LEFT JOIN endereco
    ON usuario.cep = endereco.cep

    LEFT JOIN venda
    ON venda.cli = usuario.id

    WHERE 1=1
    ${filtro}

    ORDER BY usuario.nasc ${ordenar}

    LIMIT ${porPagina}
    OFFSET ${offset}
    `

    var res=db.exec(query)

    var html=`<table border=1>

    <tr>
    <th>ID</th>
    <th>Nome</th>
    <th>Telefone</th>
    <th>Email</th>
    <th>Data de Nascimento</th>
    <th>CEP</th>
    <th>Cidade</th>
    <th>Código Venda</th>
    <th>Data Venda</th>
    <th>Total Venda</th>
    <th>Deletar</th>
    </tr>`

    if(res.length){
        for(var l of res[0].values){

            html+=`<tr onclick="editarCadCli(this)">
            <td>${l[0]}</td>
            <td>${l[1]} ${l[2]}</td>
            <td>${l[3]}</td>
            <td>${l[4]}</td>
            <td>${l[5]}</td>
            <td>${l[6]??"-"}</td>
            <td>${l[7]??"-"}</td>
            <td>${l[8]??"-"}</td>
            <td>${l[9]??"-"}</td>
            <td>${l[10]??"-"}</td>
            <td><button onclick="event.stopPropagation();
            deletarCadCli(this.closest('tr'))">Deletar</button></td>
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
    consultarCli();
}

function pagAnterior(){
    if(pagina>1){
        pagina--;
    }
    consultarCli();
}