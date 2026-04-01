let usuarioLogado = null;
const musica = document.getElementById("musica");

const API_KEY = "$2a$10$PB9hutsbo0toVZORiKulbOuDh.ryeToSKj6HaijOO9Wbj4TqhggVO";
const BIN_ID = "69cc8e1f36566621a869f1b5";

window.addEventListener("load", () => {
    document.getElementById("site").style.display = "none";

    mostrarTextos();
    carregarFotos();
    verificarMusica();

    const estado = localStorage.getItem("musica");
    if (estado === "tocando") {
        musica.play().catch(() => {});
    }

    iniciarUpload();
});

/* MENU */
function toggleMenu(){
    document.getElementById("menu").classList.toggle("ativo");
}

/* NAVEGAÇÃO */
function mostrar(sec){
    document.querySelectorAll(".secao").forEach(s => {
        s.classList.remove("ativa");
    });
    document.getElementById(sec).classList.add("ativa");
}

/* LOGIN */
const usuarios = {
    admin: { user: "mary", pass: "020623" },
    ela: { user: "julia", pass: "020623" }
};

function login(){
    let user = document.getElementById("usuario").value;
    let pass = document.getElementById("senha").value;
    let status = document.getElementById("statusLogin");

    if(user === usuarios.admin.user && pass === usuarios.admin.pass){
        usuarioLogado = "admin";
        document.querySelector(".admin").style.display = "block";
        entrarSite();
        status.innerText = "Bem-vinda Mary! 💖";
        musica.play().catch(() => {});
    }
    else if(user === usuarios.ela.user && pass === usuarios.ela.pass){
        usuarioLogado = "ela";
        entrarSite();
        status.innerText = "Oi Julia! ❤️";
        musica.play().catch(() => {});
    }
    else{
        status.innerText = "❌ Login incorreto";
    }
}

function entrarSite(){
    document.getElementById("opening").style.display = "none";
    document.getElementById("site").style.display = "block";
}

/* CONTADOR */
const inicio = new Date("2023-06-02");

function atualizarTempo(){
    const agora = new Date();
    let diff = agora - inicio;

    let dias = Math.floor(diff / (1000*60*60*24));
    let horas = Math.floor(diff / (1000*60*60) % 24);
    let minutos = Math.floor(diff / (1000*60) % 60);
    let segundos = Math.floor(diff / 1000 % 60);

    document.getElementById("dias").innerText = dias;
    document.getElementById("horas").innerText = horas;
    document.getElementById("minutos").innerText = minutos;
    document.getElementById("segundos").innerText = segundos;
}

setInterval(atualizarTempo, 1000);

/*musica*/
function verificarMusica() {
    const musica = document.getElementById("musica");
    if (!musica) return;
}

/* TEXTOS */
async function salvarTexto(){
    if(usuarioLogado !== "admin"){
        alert("Só Mary pode escrever ❤️");
        return;
    }

    let campo = document.getElementById("novoTexto");
    let texto = campo.value.trim();
    if(!texto) return;

    try{
        let res = await fetch(`https://api.jsonbin.io/v3/b/${BIN_ID}`, {
         headers: { "X-Master-Key": API_KEY }
        });

        let data = await res.json();
        let textos = data.record?.textos ?? [];
        let fotos = data.record?.fotos ?? [];

        textos.unshift({
            texto,
            data: new Date().toLocaleString('pt-BR'),
            autor: "Mary 💖"
        });

        await fetch(`https://api.jsonbin.io/v3/b/${BIN_ID}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "X-Master-Key": API_KEY,
                "X-Bin-Versioning": false
            },
            body: JSON.stringify({ textos, fotos })
        });

        campo.value = "";
        mostrarTextos();

    } catch(e){
        console.error(e);
    }
}

async function mostrarTextos(){
    try{
        let res = await fetch(`https://api.jsonbin.io/v3/b/${BIN_ID}/latest`, {
            headers: { "X-Master-Key": API_KEY }
        });

        let data = await res.json();
        let textos = data.record?.textos ?? [];

        let lista = document.getElementById("listaTextos");
        lista.innerHTML = "";

        textos.forEach(t=>{
            let div = document.createElement("div");
            div.className = "texto-item";
            div.innerHTML = `
                <div>${t.texto}</div>
                <small>${t.data}</small>
            `;
            lista.appendChild(div);
        });

    }catch(e){
        console.error(e);
    }
}

/* FOTOS */
async function carregarFotos(){
    try{
        let res = await fetch(`https://api.jsonbin.io/v3/b/${BIN_ID}/latest`, {
            headers: { "X-Master-Key": API_KEY }
        });

        let data = await res.json();
        let fotos = data.record?.fotos ?? [];

        let galeria = document.getElementById("galeria");
        galeria.innerHTML = "";

        fotos.forEach(src=>{
            let img = document.createElement("img");
            img.src = src;
            galeria.appendChild(img);
        });

    }catch(e){
        console.error(e);
    }
}

/* UPLOAD */
function iniciarUpload() {
    const uploadInput = document.getElementById("upload");

    if (!uploadInput) {
        console.log("Input upload não encontrado");
        return;
    }

    uploadInput.addEventListener("change", async function (e) {
        console.log("Upload detectado");

        const file = e.target.files[0];
        if (!file) {
            console.log("Nenhum arquivo selecionado");
            return;
        }

        const reader = new FileReader();

        reader.onload = async function (event) {
            try {
                const src = event.target.result;

                const res = await fetch(`https://api.jsonbin.io/v3/b/${BIN_ID}`, {
                    headers: {
                        "X-Master-Key": API_KEY
                    }
                });

                const data = await res.json();

                const textos = data.record?.textos ?? [];
                const fotos = data.record?.fotos ?? [];

                fotos.unshift(src);

                await fetch(`https://api.jsonbin.io/v3/b/${BIN_ID}`, {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        "X-Master-Key": API_KEY,
                        "X-Bin-Versioning": false
                    },
                    body: JSON.stringify({
                        textos,
                        fotos
                    })
                });

                console.log("Foto enviada com sucesso");
                carregarFotos();
            } catch (err) {
                console.error("Erro no upload:", err);
            }
        };

        reader.onerror = function () {
            console.error("Erro ao ler arquivo");
        };

        reader.readAsDataURL(file);
    });
}

window.addEventListener("load", iniciarUpload);

/* MÚSICA */
function toggleMusica(){
    if(musica.paused){
        musica.play();
    } else {
        musica.pause();
    }
}

/* ATUALIZAÇÃO AUTOMÁTICA */
setInterval(mostrarTextos, 3000);
setInterval(carregarFotos, 4000);