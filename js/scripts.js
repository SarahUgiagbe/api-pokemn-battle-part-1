console.log("JS loaded")

const url = "https://pokeapi.co/api/v2/pokemon"

const fighters = Array.from(document.querySelectorAll(".fighter"))
const message = document.querySelector("#message")
const newBattleButton = document.querySelector("#newbattle")

// game state
let currentTurn = 0   // 0 = left Pokémon, 1 = right Pokémon
let gameOver = true   // true while loading or after the battle ends
let busy = false      // true while an attack is playing out

// ---------- API ----------

const fetchPokemonData = (pokemonId) => {
    const apiUrl = url + "/" + pokemonId
    return fetch(apiUrl).then((response) => {
        if (!response.ok) {
            throw new Error("Failed to fetch with data ID " + pokemonId)
        }
        return response.json()
    })
}

const getRandomPokemonId = () => {
    return Math.floor(Math.random() * 151) + 1
}

// ---------- cards and health ----------

const getName = (fighterElement) => {
    return fighterElement.querySelector("h2").textContent
}

const updateHealthBar = (fighterElement) => {
    const maxHp = Number(fighterElement.dataset.maxHp)
    const hp = Number(fighterElement.dataset.hp)
    const percent = (hp / maxHp) * 100

    const fill = fighterElement.querySelector(".healthfill")
    fill.style.width = percent + "%"

    fill.classList.remove("medium", "low")
    if (percent <= 25) {
        fill.classList.add("low")
    } else if (percent <= 50) {
        fill.classList.add("medium")
    }

    fighterElement.querySelector(".hptext").textContent = "HP " + hp + " / " + maxHp
}

const takeDamage = (fighterElement, damage) => {
    const newHp = Math.max(0, Number(fighterElement.dataset.hp) - damage)
    fighterElement.dataset.hp = newHp
    updateHealthBar(fighterElement)
}

const updatePokemonCard = (fighterElement, pokemonData) => {
    const name = pokemonData.species.name
    const picture = pokemonData.sprites.front_default
    const type = pokemonData.types[0].type.name

    fighterElement.querySelector("h3").textContent = type
    fighterElement.querySelector("h2").textContent = name
    fighterElement.querySelector("img").src = picture
    fighterElement.querySelector("img").alt = name
    fighterElement.querySelector(".pokemon").className = "pokemon " + type

    // stats from the API: [0] = hp, [1] = attack, [2] = defense
    fighterElement.dataset.maxHp = pokemonData.stats[0].base_stat
    fighterElement.dataset.hp = pokemonData.stats[0].base_stat
    fighterElement.dataset.attack = pokemonData.stats[1].base_stat
    fighterElement.dataset.defense = pokemonData.stats[2].base_stat

    fighterElement.querySelector(".pokecard").classList.remove("fainted", "hit")
    updateHealthBar(fighterElement)
}

// ---------- turns ----------

const setMessage = (text) => {
    message.textContent = text
}

// Only the button of the Pokémon whose turn it is can be clicked
const updateButtons = () => {
    fighters.forEach((fighterElement, index) => {
        const button = fighterElement.querySelector(".attackbtn")
        button.disabled = gameOver || busy || index !== currentTurn
    })
}

// Strong attack vs. weak defense = more damage, with some randomness
const calculateDamage = (attacker, defender) => {
    const attack = Number(attacker.dataset.attack)
    const defense = Number(defender.dataset.defense)
    const randomFactor = 0.85 + Math.random() * 0.3   // between 0.85 and 1.15
    return Math.max(1, Math.round((attack / defense) * 20 * randomFactor))
}

const attack = (attackerIndex) => {
    // ignore clicks when it is not this Pokémon's turn
    if (gameOver || busy || attackerIndex !== currentTurn) {
        return
    }

    busy = true
    updateButtons()

    const attacker = fighters[attackerIndex]
    const defender = fighters[1 - attackerIndex]
    const damage = calculateDamage(attacker, defender)

    takeDamage(defender, damage)
    setMessage(getName(attacker) + " attacks for " + damage + " damage!")

    // shake the card that got hit
    const defenderCard = defender.querySelector(".pokecard")
    defenderCard.classList.remove("hit")
    void defenderCard.offsetWidth   // lets the animation restart
    defenderCard.classList.add("hit")

    // did the defender faint?
    if (Number(defender.dataset.hp) === 0) {
        defenderCard.classList.add("fainted")
        setMessage(getName(defender) + " fainted! " + getName(attacker) + " wins!")
        gameOver = true
        busy = false
        updateButtons()
        newBattleButton.style.display = "block"
        return
    }

    // wait a moment, then give the turn to the other Pokémon
    setTimeout(() => {
        currentTurn = 1 - currentTurn
        busy = false
        setMessage(getName(fighters[currentTurn]) + "'s turn")
        updateButtons()
    }, 1000)
}

// ---------- start a battle ----------

const startBattle = () => {
    gameOver = true
    busy = false
    newBattleButton.style.display = "none"
    setMessage("Loading...")
    updateButtons()

    const requests = fighters.map((fighterElement) => {
        return fetchPokemonData(getRandomPokemonId()).then((pokemonData) => {
            updatePokemonCard(fighterElement, pokemonData)
        })
    })

    // wait until BOTH Pokémon are loaded
    Promise.all(requests)
        .then(() => {
            currentTurn = 0
            gameOver = false
            setMessage(getName(fighters[currentTurn]) + "'s turn")
            updateButtons()
        })
        .catch((error) => {
            console.log("Something went wrong:", error.message)
            setMessage("Could not load the Pokémon. Try again.")
            newBattleButton.style.display = "block"
        })
}

// ---------- buttons ----------

fighters.forEach((fighterElement, index) => {
    fighterElement.querySelector(".attackbtn").addEventListener("click", () => {
        attack(index)
    })
})

newBattleButton.addEventListener("click", startBattle)

startBattle()