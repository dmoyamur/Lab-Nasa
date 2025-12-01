//! Fecha Local 
function fechaActualLocal(){
    const fechaActual = new Date();
    fechaActual.setMinutes(fechaActual.getMinutes() - fechaActual.getTimezoneOffset());
    return fechaActual.toISOString().split("T")[0];
}

//!Toma como máximo la fecha actual y no una posterior
const fechaUsu = document.getElementById("fechaConsulta");
fechaUsu.max = fechaActualLocal();

//!Conectar con la API
const API_KEY = "pTngXb4FqabYOuoFqJsnTCkoZBywc6sCjI7PhHG3"

document.getElementById("consultaFecha").addEventListener("click", function() {
    const fecha = fechaUsu.value;
    APOD(fecha);
});


//!Trae los datos de la API
async function APOD(fecha){
    const url = `https://api.nasa.gov/planetary/apod?api_key=${API_KEY}&date=${fecha}`;
    
    const respuesta = await fetch(url);
    const informacion = await respuesta.json();
    apodActual=informacion;
    
    document.getElementById("titulo").textContent=informacion.title;
    document.getElementById("fecha").textContent=informacion.date;
    document.getElementById("explicacion").textContent=informacion.explanation;
    
    const imagenVideo = document.getElementById("imgVideo");

    if(informacion.media_type==="image"){
        imagenVideo.innerHTML = `<img src="${informacion.url}" alt="Imagen APOD">`;
    } else if (informacion.media_type==="video"){
        imagenVideo.innerHTML = `<iframe src="${informacion.url}"></iframe>`;
    }

    document.getElementById("btnFavorito").style.display="inline-block";
}

//!Mis favoritos
//!Agregar la función al botón Agregar Favoritos
document.getElementById("btnFavorito").addEventListener("click",guardarFavorito);

function guardarFavorito(){
    let favoritos = JSON.parse(localStorage.getItem("favoritosAPOD")) || [];

    const existe = favoritos.some(fav => fav.date === apodActual.date);
    if (existe){
        alert("Esta fecha ya ha sido cargada a Mis Favoritos");
        return;
    }
    favoritos.push(apodActual);
    localStorage.setItem("favoritosAPOD", JSON.stringify(favoritos));
    alert("Esta fecha ha sido guardada en Mis Favoritos");
    mostrarFavoritos();
}

//!Crear Cards de Favoritos
function mostrarFavoritos(){
    const contMisFavoritos = document.getElementById("misFavoritos");
    contMisFavoritos.innerHTML="";
    let favoritos = JSON.parse(localStorage.getItem("favoritosAPOD")) || [];

    const seccionFavoritos = document.getElementById("seccionFavoritos");
    seccionFavoritos.style.display = favoritos.length >0 ? "block":"none";

    favoritos.forEach(fav => {
        const card = document.createElement("div");
        card.className = "card col-12 col-sm-6 col-md-4 col-lg-4";
        let contenido="";
        if(fav.media_type==="image"){
        contenido = `<img class="img-fluid rounded" src="${fav.url}" alt="Imagen APOD">`;
        } else if (fav.media_type==="video"){
        contenido = `<iframe class="img-fluid rounded" src="${fav.url}"></iframe>`;
        }
        card.innerHTML = `
        <div class="card-body">
            <button class="bi bi-trash eliminarFav" data-bs-toggle="tooltip" title="Eliminar" data-fecha="${fav.date}"></button>
            <h5 class="card-title">${fav.title}</h5>
            <p class="card-text"><strong>Fecha:</strong> ${fav.date}</p>
            <div class="imgCard">${contenido}</div>
            </br>
            <button class="ampliarInfo" id="btnAmpliarInfo" data-fecha="${fav.date}">Ampliar Información</button>
        </div>
        `;

        contMisFavoritos.appendChild(card);
    });
}
mostrarFavoritos();

//!Capurar un favorito
document.addEventListener("click", function(e){
    if(e.target.classList.contains("ampliarInfo")){
        const fecha = e.target.dataset.fecha;
        modalSeleccion(fecha);
    }
});

//!Muestra el favorito en una ventana modal
function modalSeleccion(fecha){
    let favoritos = JSON.parse(localStorage.getItem("favoritosAPOD")) || [];
    const fav = favoritos.find(f=> f.date === fecha);
    if(!fav) return

    document.getElementById("tituloModal").textContent=fav.title;
    document.getElementById("fechaModal").textContent=fav.date;
    document.getElementById("explicacionModal").textContent=fav.explanation;
    
    let imagenVideoModal = "";

    if(fav.media_type==="image"){
        imagenVideoModal = `<img class="img-fluid rounded" src="${fav.url}" alt="Imagen APOD">`;
    } else if (fav.media_type==="video"){
        imagenVideoModal = `<iframe class="img-fluid rounded" src="${fav.url}"></iframe>`;
    }
    document.getElementById("modalMedia").innerHTML = imagenVideoModal;
    
    const modal = new bootstrap.Modal(document.getElementById("modalDetalle"));
        modal.show();
}


//!Eliminar un ítem de favoritos
function eliminarFavorito(fecha){
    let favoritos = JSON.parse(localStorage.getItem("favoritosAPOD")) || [];
    favoritos=favoritos.filter(fav=>fav.date !== fecha);
    localStorage.setItem("favoritosAPOD", JSON.stringify(favoritos));
    mostrarFavoritos();
}

document.addEventListener("click",(e)=>{
    if (e.target.classList.contains("eliminarFav")){
        const fecha = e.target.dataset.fecha;
        eliminarFavorito(fecha)
    }
})

//!Elminar todos los datos del localStorage
document.getElementById("btnBorrarTodo").addEventListener("click",function(){
    localStorage.removeItem("favoritosAPOD");
    alert("Ya no tienes favoritos");
    mostrarFavoritos();
})