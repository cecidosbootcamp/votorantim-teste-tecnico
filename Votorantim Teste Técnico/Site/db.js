let db

async function iniciarDB(){

    var SQL= await initSqlJs({locateFile:file=>file});
    var mem= localStorage.getItem("db");


    if(mem){
        db= new SQL.Database(
            Uint8Array.from(JSON.parse(mem)));
        console.log("banco carregado da memória");
        console.log(db.exec("SELECT * FROM usuario"))
        console.log(db.exec("SELECT * FROM endereco"))
    }

    else{
        db=new SQL.Database();
        geraTabelas();
        salvarDB();
        console.log("banco criado do zero");
    }
}

//Salva a database na memória
function salvarDB(){

    var dados=db.export();

    localStorage.setItem("db",JSON.stringify(
        Array.from(dados)))
    console.log("Banco salvo")
}

//Cria as tabelas necessárias, caso não tenha um banco na memória
function geraTabelas(){

    //Tabela Endereço
    db.run(`CREATE TABLE IF NOT EXISTS endereco(
    cep TEXT PRIMARY KEY,
    rua TEXT,
    bairro TEXT,
    cidade TEXT,
    estado TEXT)`)

    //Tabela Usuário
    db.run(`CREATE TABLE IF NOT EXISTS usuario(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT,
    sobrenome TEXT,
    nasc TEXT,
    telefone TEXT,
    email TEXT UNIQUE,
    cep TEXT,
    FOREIGN KEY(cep) REFERENCES endereco(cep))`)

    //Tabela Produto
    db.run(`CREATE TABLE IF NOT EXISTS produto(
    cod TEXT
    PRIMARY KEY,
    nome TEXT,
    descricao TEXT,
    valor REAL,
    dataCadastro TEXT)`)

    //Tabela Venda
    db.run(`CREATE TABLE IF NOT EXISTS venda(
    idVenda INTEGER PRIMARY KEY AUTOINCREMENT,
    cli INTEGER,
    prod TEXT,
    qntd TEXT,
    data TEXT,
    total REAL,
    FOREIGN KEY(cli) REFERENCES usuario(id))`)
}
