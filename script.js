const container = document.getElementById("container");
const pokemonContainer = document.getElementById("pokemonContainer");
const suggestionContainer = document.getElementById("suggestions");
const searchInput = document.getElementById("searchInput");
const pokemonDisplay = document.getElementById("pokemonDisplay");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");
const pageNumbers = document.getElementById("page-numbers");

let currentPage = 1;
const pokemonsPerPage = 10;
let allPokemon = [];

//funcion para sacar el id de la url
function getIdFromUrl(url) {
    const match = url.match(/\/pokemon\/(\d+)\//);
    return match ? parseInt(match[1]) : null;
}

//funcion para obtener el tipo
function getTypeName(typeName) {
    const types = {
        normal: "normal", fighting: "lucha", flying: "volador", poison: "veneno",
        ground: "tierra", rock: "roca", bug: "bicho", ghost: "fantasma",
        steel: "acero", fire: "fuego", water: "agua", grass: "planta", electric: "eléctrico",
        psychic: "psíquico", ice: "hielo", dragon: "dragón", dark: "siniestro", fairy: "hada"
    };
    return types[typeName] || "normal";
}

//funcion para ver las sugerencias en el buscador
function showSuggestions(value) {
    suggestionContainer.innerHTML = "";
    if (!value) {
        return;
    }

    const filtered = allPokemon.filter((pokemon) =>
        pokemon.name.toLowerCase().startsWith(value.toLowerCase())
    );

    filtered.slice(0, 5).forEach((pokemon) => {
        const div = document.createElement("div");
        div.textContent = pokemon.name;
        div.classList.add("suggestion-item");
        div.addEventListener("click", () => {
            searchInput.value = pokemon.name;
            suggestionContainer.innerHTML = "";
            fetchAndShowPokemon(pokemon.name);
        });
        suggestionContainer.appendChild(div);
    });
}

//mostrar pokemon
function fetchAndShowPokemon(nameOrId) {
    fetch(`https://pokeapi.co/api/v2/pokemon/${nameOrId.toLowerCase()}`)
        .then((res) => {
            if (!res.ok) throw new Error("Pokémon no encontrado");
            return res.json();
        }).then((data) => {
            displayDetails(data);
        }).catch((err) => {
            alert(err.message);
            pokemonDisplay.innerHTML = "";
        });
    pokemonDisplay.innerHTML = ""
}

//obtener todos los pokemon
async function getAllPokemons() {
    try {
        const res = await fetch("https://pokeapi.co/api/v2/pokemon?limit=1025");
        const data = await res.json();

        allPokemon = data.results.map(pokemon => ({
            name: pokemon.name,
            url: pokemon.url,
            id: getIdFromUrl(pokemon.url),
        }));

        //ordenar de menor a mayor
        allPokemon.sort((a, b) => a.id - b.id);

        //funcion para cargar la pagina actual
        loadPage(currentPage)
    } catch (error) {
        container.innerHTML = `<p style="color:#e74c3c;">Error cargando pokemons</p>`;
    }
}

//funcion para mostrar el numero de pagina
async function loadPage(page) {
    pokemonContainer.innerHTML = ""
    const start = (page - 1) * pokemonsPerPage;
    const end = start + pokemonsPerPage;

    const pagePokemon = allPokemon.slice(start, end);

    const detailedPokemons = await Promise.all(
        pagePokemon.map(async pokemon => {
            const res = await fetch(pokemon.url);
            return await res.json();
        })
    );

    //crear cartas para cada pokemon
    detailedPokemons.forEach(pokemon => {
        pokemonContainer.appendChild(createPokemonCard(pokemon));
    });
}

//funcion para crear cards de pokemon
function createPokemonCard(data) {
    const card = document.createElement("div");
    card.classList.add("card");

    //imagen con fondo
    const imgWrapper = document.createElement("div");
    imgWrapper.classList.add("pokemon-img-wrapper");
    imgWrapper.style.background = "#ffffff";
    //imagen
    const img = document.createElement("img");
    img.src = data.sprites.other["official-artwork"].front_default || data.sprites.front_default;
    img.alt = data.name;
    //nombre
    const name = document.createElement("div");
    name.classList.add("pokemon-name");
    name.textContent = data.name.toUpperCase();
    //id
    const id = document.createElement("div");
    id.classList.add("pokemon-id");
    id.textContent = `#${data.id.toString().padStart(4, "0")}`;
    //id de Fondo
    const rearID = document.createElement("div");
    rearID.classList.add("rear-id");
    rearID.textContent = `#${data.id.toString().padStart(4, "0")}`;
    //tipos
    const typesDiv = document.createElement("div");
    typesDiv.classList.add("type-container");

    data.types.forEach(t => {
        const typeElement = document.createElement("div");
        typeElement.textContent = getTypeName(t.type.name);;
        typesDiv.appendChild(typeElement);
    });

    // card.appendChild(imgWrapper);
    // card.appendChild(rearID);

    const details = document.createElement("div");
    details.classList.add("pokemon-details");
    
    card.appendChild(img);
    card.appendChild(details);
    details.appendChild(id);
    details.appendChild(name);
    card.appendChild(typesDiv);
    
    card.addEventListener("click", () => {
        displayDetails(data);
        pokemonDisplay.innerHTML = ""
    });
    return card;
}

//crear los detalles del pokemon
async function displayDetails(data) {
    try {
        const detailsNmId = document.createElement("div");
        detailsNmId.classList.add("pokemon-nm-id");
        pokemonDisplay.appendChild(detailsNmId);
        //name
        const name = document.createElement("div");
        name.classList.add("pokemon-select-name");
        name.textContent = data.name.toUpperCase();
        //id
        const id = document.createElement("div");
        id.classList.add("pokemon-select-id");
        id.textContent = `#${data.id.toString().padStart(4, "0")}`;
        
        detailsNmId.appendChild(name);
        detailsNmId.appendChild(id);
        //imagen
        const imgPokemon = document.createElement("img");
        imgPokemon.src = data.sprites.other["official-artwork"].front_default || data.sprites.front_default;
        imgPokemon.alt = data.name;
        
        //detalles altura, peso y color
        const details = document.createElement("div");
        detailsNmId.classList.add("pokemon-details");
        pokemonDisplay.appendChild(detailsNmId);
        //altura
        const heightPokemon = document.createElement("div");
        heightPokemon.classList.add("pokemon-m");
        heightPokemon.textContent = `Altura: ${(data.height / 10).toFixed(1)} m`;
        details.appendChild(heightPokemon);
        //peso
        const kgPokemon = document.createElement("div");
        kgPokemon.classList.add("pokemon-kg");
        kgPokemon.textContent = `Peso: ${(data.weight / 10).toFixed(1)} kg`;
        details.appendChild(kgPokemon);
        //color
        const speciesRes = await (await fetch(data.species.url)).json();
        const dataColor = await (await fetch(speciesRes.color.url)).json(); 
        const colorPokemon = dataColor.names.find(entry => entry.language.name === "es");

        const colorPokemonDiv = document.createElement("div");
        colorPokemonDiv.classList.add("pokemon-color");
        colorPokemonDiv.textContent = colorPokemon.name;
        details.appendChild(colorPokemonDiv);
        
        //tipos de pokemon
        const typesDiv = document.createElement("div");
        typesDiv.classList.add("details-types");

        data.types.forEach(t => {
            const typeElement = document.createElement("div");
            typeElement.textContent = getTypeName(t.type.name);;
            typesDiv.appendChild(typeElement);
        });

        //descripcion del pokemon
        const flavorEntry = speciesRes.flavor_text_entries.find( 
            entry => entry.language.name === "es"
        );
        const descriptionPoke = flavorEntry ? flavorEntry.flavor_text.replace(/\f/g, " ") : "Descripción no disponible";
        
        const description = document.createElement("div");
        description.classList.add("description-pokemon");
        description.textContent = descriptionPoke;

        //insertar en el contenedor pokemonDisplay
        pokemonDisplay.appendChild(detailsNmId);
        pokemonDisplay.appendChild(imgPokemon);
        pokemonDisplay.appendChild(details);
        pokemonDisplay.appendChild(typesDiv);
        pokemonDisplay.appendChild(description);
        //
    } catch (error) {
        pokemonDisplay.innerHTML = `<p style="color:#e74c3c;">Error cargando detalle</p>`;
    }
}

//Eventos
searchInput.addEventListener("input", () => {
    showSuggestions(searchInput.value);
});

searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    suggestionContainer.innerHTML = "";
    fetchAndShowPokemon(searchInput.value);
});

prevBtn.addEventListener("click", () => {
    if (currentPage > 1) {
        currentPage--;
        loadPage(currentPage);
    }
});

nextBtn.addEventListener("click", () => {
    const totalPages = Math.ceil(allPokemon.length / pokemonsPerPage);
    if (currentPage < totalPages) {
        currentPage++;
        loadPage(currentPage);
    }
});


getAllPokemons();