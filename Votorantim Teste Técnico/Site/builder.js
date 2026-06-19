//cria páginas dinamicamente
function criaPagina(titulo, campos,form){
    var pag = `<h2>${titulo}</h2><form id=${form}>`;

    for (var i of campos){
        pag +=`<div class=${i.classe}>
        <label>${i.label}</label>
        <input type="text" id=${i.id}></div>`
    
    }
    pag+=`</form>`

    document.getElementById("main").innerHTML=pag
}