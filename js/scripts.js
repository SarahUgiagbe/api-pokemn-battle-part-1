console.log("JS loaded")

const url = "https://pokeapi.co/api/v2/pokemon"
console.log("STEP 1 - base:", url)

const fetchPokemonData = (pokemonId) => {
    const apiUrl = url + "/" + pokemonId
    return fetch(apiUrl).then((response) => {
        if (!response.ok) {
            throw new Error("Failed to fetch with data ID " + pokemonId)
        }
        return response.json()
    })
}

const updatePokemonCard = (cardElement, pokemonData) => {
    const name = pokemonData.species.name
    const picture = pokemonData.sprites.front_default
    const type = pokemonData.types[0].type.name

    cardElement.querySelector("h3").textContent = type
    cardElement.querySelector("h2").textContent = name
    cardElement.querySelector("img").src = picture
    cardElement.querySelector("img").alt = name
    cardElement.querySelector(".pokemon").className = "pokemon " + type
}

const getRandomPokemonId = () => {
    const randomPokemonId = Math.floor(Math.random() * 151) + 1
    console.log("STEP 5 - random id:", randomPokemonId)
    return randomPokemonId
}

const displayRandomPokemon = () => {
    const cardElements = document.querySelectorAll(".pokecard")

    cardElements.forEach((cardElement) => {
        const randomPokemonId = getRandomPokemonId()

        fetchPokemonData(randomPokemonId)
            .then((pokemonData) => {
                console.log("STEP 6 - data arrived for id", randomPokemonId, pokemonData)
                updatePokemonCard(cardElement, pokemonData)
            })
            .catch((error) => {
                console.log("STEP 6 - something went wrong:", error.message)
            })
    })
}

displayRandomPokemon()