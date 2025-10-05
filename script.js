// ==================== FOOTBALL LINEUP APP ====================
// Modern and elegant football lineup management system

document.addEventListener('DOMContentLoaded', () => {
    // ==================== STATE MANAGEMENT ====================
    let players = JSON.parse(localStorage.getItem('players')) || [];
    let fieldPositions = JSON.parse(localStorage.getItem('fieldPositions')) || {};
    let matchInfo = JSON.parse(localStorage.getItem('matchInfo')) || {
        homeTeam: 'TUPAK RANTINA FC',
        awayTeam: '',
        date: '',
        time: '',
        location: ''
    };
    let sponsors = JSON.parse(localStorage.getItem('sponsors')) || [];
    let draggedElement = null;
    let dragSource = null; // 'bench' or 'field'

    // ==================== DOM ELEMENTS ====================
    const playerForm = document.getElementById('player-form');
    const playerList = document.getElementById('player-list');
    const footballField = document.getElementById('football-field');
    const formationSelect = document.getElementById('formation');
    const playerPhotoInput = document.getElementById('player-photo');
    const fileNameSpan = document.getElementById('file-name');
    const modal = document.getElementById('player-modal');
    const modalOverlay = modal.querySelector('.modal-overlay');
    const modalClose = modal.querySelector('.modal-close');
    
    // Sidebars and toggles
    const togglePlayersBtn = document.getElementById('toggle-players');
    const toggleMatchBtn = document.getElementById('toggle-match');
    const toggleSponsorsBtn = document.getElementById('toggle-sponsors');
    const playersPanel = document.getElementById('players-panel');
    const matchPanel = document.getElementById('match-panel');
    const sponsorsPanel = document.getElementById('sponsors-panel');
    const mainContainer = document.getElementById('main-container');
    const rightPanel = document.querySelector('.right-panel');
    
    // Match form
    const matchForm = document.getElementById('match-form');
    
    // Sponsors
    const sponsorForm = document.getElementById('sponsor-form');
    const sponsorsList = document.getElementById('sponsors-list');
    const sponsorsDocker = document.getElementById('sponsors-docker');
    const sponsorLogoInput = document.getElementById('sponsor-logo');
    const sponsorFileNameSpan = document.getElementById('sponsor-file-name');

    // ==================== FORMATIONS - HORIZONTAL FIELD ====================
    const formations = {
        '4-4-2': [
            { id: 'gk', left: '8%', top: '50%', label: 'POR' },
            { id: 'def1', left: '25%', top: '15%', label: 'DFC' },
            { id: 'def2', left: '25%', top: '38%', label: 'DFC' },
            { id: 'def3', left: '25%', top: '62%', label: 'DFC' },
            { id: 'def4', left: '25%', top: '85%', label: 'DFC' },
            { id: 'mid1', left: '48%', top: '15%', label: 'MC' },
            { id: 'mid2', left: '48%', top: '38%', label: 'MC' },
            { id: 'mid3', left: '48%', top: '62%', label: 'MC' },
            { id: 'mid4', left: '48%', top: '85%', label: 'MC' },
            { id: 'fwd1', left: '75%', top: '38%', label: 'DC' },
            { id: 'fwd2', left: '75%', top: '62%', label: 'DC' }
        ],
        '4-3-3': [
            { id: 'gk', left: '8%', top: '50%', label: 'POR' },
            { id: 'def1', left: '25%', top: '15%', label: 'DFC' },
            { id: 'def2', left: '25%', top: '38%', label: 'DFC' },
            { id: 'def3', left: '25%', top: '62%', label: 'DFC' },
            { id: 'def4', left: '25%', top: '85%', label: 'DFC' },
            { id: 'mid1', left: '48%', top: '25%', label: 'MC' },
            { id: 'mid2', left: '48%', top: '50%', label: 'MC' },
            { id: 'mid3', left: '48%', top: '75%', label: 'MC' },
            { id: 'fwd1', left: '75%', top: '20%', label: 'EXT' },
            { id: 'fwd2', left: '75%', top: '50%', label: 'DC' },
            { id: 'fwd3', left: '75%', top: '80%', label: 'EXT' }
        ],
        '3-5-2': [
            { id: 'gk', left: '8%', top: '50%', label: 'POR' },
            { id: 'def1', left: '25%', top: '25%', label: 'DFC' },
            { id: 'def2', left: '25%', top: '50%', label: 'DFC' },
            { id: 'def3', left: '25%', top: '75%', label: 'DFC' },
            { id: 'mid1', left: '48%', top: '10%', label: 'CAR' },
            { id: 'mid2', left: '48%', top: '30%', label: 'MC' },
            { id: 'mid3', left: '48%', top: '50%', label: 'MC' },
            { id: 'mid4', left: '48%', top: '70%', label: 'MC' },
            { id: 'mid5', left: '48%', top: '90%', label: 'CAR' },
            { id: 'fwd1', left: '75%', top: '38%', label: 'DC' },
            { id: 'fwd2', left: '75%', top: '62%', label: 'DC' }
        ],
        '4-2-3-1': [
            { id: 'gk', left: '8%', top: '50%', label: 'POR' },
            { id: 'def1', left: '25%', top: '15%', label: 'DFC' },
            { id: 'def2', left: '25%', top: '38%', label: 'DFC' },
            { id: 'def3', left: '25%', top: '62%', label: 'DFC' },
            { id: 'def4', left: '25%', top: '85%', label: 'DFC' },
            { id: 'mid1', left: '42%', top: '35%', label: 'MCD' },
            { id: 'mid2', left: '42%', top: '65%', label: 'MCD' },
            { id: 'mid3', left: '62%', top: '20%', label: 'MP' },
            { id: 'mid4', left: '62%', top: '50%', label: 'MP' },
            { id: 'mid5', left: '62%', top: '80%', label: 'MP' },
            { id: 'fwd1', left: '82%', top: '50%', label: 'DC' }
        ]
    };

    // ==================== INITIALIZATION ====================
    init();

    function init() {
        setupEventListeners();
        createFieldPositions(formations['4-4-2']);
        loadPlayers();
        loadFieldPositions();
        updatePlayerCards();
        loadMatchInfo();
        loadSponsors();
        updateSponsorsDocker();
    }

    // ==================== EVENT LISTENERS ====================
    function setupEventListeners() {
        // Player form
        playerForm.addEventListener('submit', handleFormSubmit);
        formationSelect.addEventListener('change', handleFormationChange);
        playerPhotoInput.addEventListener('change', handleFileInputChange);
        
        // Modal
        modalClose.addEventListener('click', closeModal);
        modalOverlay.addEventListener('click', closeModal);
        document.getElementById('return-to-bench').addEventListener('click', returnPlayerToBench);
        
        // Sidebar toggles
        togglePlayersBtn.addEventListener('click', () => toggleSidebar(playersPanel, togglePlayersBtn));
        toggleMatchBtn.addEventListener('click', () => toggleSidebar(matchPanel, toggleMatchBtn));
        toggleSponsorsBtn.addEventListener('click', () => toggleSidebar(sponsorsPanel, toggleSponsorsBtn));
        
        // Match form
        matchForm.addEventListener('submit', handleMatchFormSubmit);
        
        // Sponsor form
        sponsorForm.addEventListener('submit', handleSponsorFormSubmit);
        sponsorLogoInput.addEventListener('change', handleSponsorFileInputChange);
    }

    // ==================== SIDEBAR MANAGEMENT ====================
    function toggleSidebar(panel, button) {
        // Close other panels
        const allPanels = [playersPanel, matchPanel, sponsorsPanel];
        const allButtons = [togglePlayersBtn, toggleMatchBtn, toggleSponsorsBtn];
        
        const isCurrentlyActive = panel.classList.contains('active');
        
        allPanels.forEach((p, index) => {
            if (p !== panel) {
                p.classList.remove('active');
                allButtons[index].classList.remove('active');
            }
        });
        
        // Toggle current panel
        if (isCurrentlyActive) {
            panel.classList.remove('active');
            button.classList.remove('active');
            mainContainer.classList.remove('sidebar-expanded');
        } else {
            panel.classList.add('active');
            button.classList.add('active');
            mainContainer.classList.add('sidebar-expanded');
        }
    }

    function handleFileInputChange(e) {
        const fileName = e.target.files[0]?.name || 'Seleccionar imagen...';
        fileNameSpan.textContent = fileName;
    }

    function handleSponsorFileInputChange(e) {
        const fileName = e.target.files[0]?.name || 'Seleccionar logo...';
        sponsorFileNameSpan.textContent = fileName;
    }

    function handleFormSubmit(e) {
        e.preventDefault();
        
        const name = document.getElementById('player-name').value.trim();
        const number = parseInt(document.getElementById('player-number').value);
        const age = parseInt(document.getElementById('player-age').value);
        const position = document.getElementById('player-position').value;
        const favoritePosition = document.getElementById('player-favorite-position').value.trim();
        const goals = parseInt(document.getElementById('player-goals').value);
        const photoFile = playerPhotoInput.files[0];

        // Validate duplicate number
        if (players.some(p => p.number === number)) {
            alert(`Ya existe un jugador con el número ${number}`);
            return;
        }

        if (photoFile) {
            const reader = new FileReader();
            reader.onload = () => {
                const player = {
                    id: Date.now(),
                    name,
                    number,
                    age,
                    position,
                    favoritePosition,
                    goals,
                    photo: reader.result
                };
                players.push(player);
                savePlayers();
                addPlayerToList(player);
                playerForm.reset();
                fileNameSpan.textContent = 'Seleccionar imagen...';
            };
            reader.readAsDataURL(photoFile);
        }
    }

    // ==================== MATCH INFO MANAGEMENT ====================
    function handleMatchFormSubmit(e) {
        e.preventDefault();
        
        matchInfo = {
            homeTeam: document.getElementById('home-team').value.trim(),
            awayTeam: document.getElementById('away-team').value.trim(),
            date: document.getElementById('match-date').value,
            time: document.getElementById('match-time').value,
            location: document.getElementById('match-location').value.trim()
        };
        
        saveMatchInfo();
        displayMatchInfo();
        alert('Información del partido guardada correctamente');
    }

    function saveMatchInfo() {
        localStorage.setItem('matchInfo', JSON.stringify(matchInfo));
    }

    function loadMatchInfo() {
        document.getElementById('home-team').value = matchInfo.homeTeam;
        document.getElementById('away-team').value = matchInfo.awayTeam;
        document.getElementById('match-date').value = matchInfo.date;
        document.getElementById('match-time').value = matchInfo.time;
        document.getElementById('match-location').value = matchInfo.location;
        displayMatchInfo();
    }

    function displayMatchInfo() {
        document.getElementById('display-home-team').textContent = matchInfo.homeTeam || 'TUPAK RANTINA FC';
        document.getElementById('display-away-team').textContent = matchInfo.awayTeam || '---';
        document.getElementById('display-match-date').textContent = matchInfo.date || '---';
        document.getElementById('display-match-time').textContent = matchInfo.time || '---';
        document.getElementById('display-match-location').textContent = matchInfo.location || '---';
    }

    // ==================== SPONSORS MANAGEMENT ====================
    function handleSponsorFormSubmit(e) {
        e.preventDefault();
        
        const name = document.getElementById('sponsor-name').value.trim();
        const logoFile = sponsorLogoInput.files[0];

        if (logoFile) {
            const reader = new FileReader();
            reader.onload = () => {
                const sponsor = {
                    id: Date.now(),
                    name,
                    logo: reader.result,
                    showInDocker: true // Por defecto visible en docker
                };
                sponsors.push(sponsor);
                saveSponsors();
                addSponsorToList(sponsor);
                updateSponsorsDocker();
                sponsorForm.reset();
                sponsorFileNameSpan.textContent = 'Seleccionar logo...';
            };
            reader.readAsDataURL(logoFile);
        }
    }

    function saveSponsors() {
        localStorage.setItem('sponsors', JSON.stringify(sponsors));
    }

    function loadSponsors() {
        sponsorsList.innerHTML = '';
        sponsors.forEach(sponsor => addSponsorToList(sponsor));
    }

    function addSponsorToList(sponsor) {
        const sponsorItem = document.createElement('div');
        sponsorItem.className = 'sponsor-item';
        sponsorItem.dataset.id = sponsor.id;
        
        const isVisible = sponsor.showInDocker !== false; // Por defecto visible
        
        sponsorItem.innerHTML = `
            <img src="${sponsor.logo}" alt="${sponsor.name}">
            <div class="sponsor-name">${sponsor.name}</div>
            <div class="sponsor-actions">
                <button class="btn-toggle ${!isVisible ? 'inactive' : ''}" onclick="toggleSponsorVisibility(${sponsor.id})" title="${isVisible ? 'Ocultar del docker' : 'Mostrar en docker'}">
                    <i class="fas ${isVisible ? 'fa-eye' : 'fa-eye-slash'}"></i>
                </button>
                <button class="btn-delete" onclick="deleteSponsor(${sponsor.id})" title="Eliminar patrocinador">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        
        sponsorsList.appendChild(sponsorItem);
    }

    function updateSponsorsDocker() {
        sponsorsDocker.innerHTML = '';
        
        // Filtrar solo los patrocinadores visibles
        const visibleSponsors = sponsors.filter(s => s.showInDocker !== false);
        
        if (visibleSponsors.length === 0) {
            sponsorsDocker.classList.remove('active');
            rightPanel.classList.remove('has-docker');
            return;
        }
        
        visibleSponsors.forEach(sponsor => {
            const container = document.createElement('div');
            container.className = 'sponsor-logo-container';
            
            const logo = document.createElement('img');
            logo.src = sponsor.logo;
            logo.alt = sponsor.name;
            logo.className = 'sponsor-logo';
            logo.title = sponsor.name;
            
            container.appendChild(logo);
            sponsorsDocker.appendChild(container);
        });
        
        sponsorsDocker.classList.add('active');
        rightPanel.classList.add('has-docker');
    }

    // Make toggleSponsorVisibility global
    window.toggleSponsorVisibility = function(sponsorId) {
        const sponsor = sponsors.find(s => s.id === sponsorId);
        if (sponsor) {
            sponsor.showInDocker = !sponsor.showInDocker;
            saveSponsors();
            loadSponsors();
            updateSponsorsDocker();
        }
    };

    // Make deleteSponsor global
    window.deleteSponsor = function(sponsorId) {
        if (confirm('¿Estás seguro de eliminar este patrocinador?')) {
            sponsors = sponsors.filter(s => s.id !== sponsorId);
            saveSponsors();
            loadSponsors();
            updateSponsorsDocker();
        }
    };

    function handleFormationChange(e) {
        const formation = e.target.value;
        // Clear current positions
        fieldPositions = {};
        saveFieldPositions();
        createFieldPositions(formations[formation]);
        updatePlayerCards();
    }

    // ==================== PLAYER MANAGEMENT ====================
    function savePlayers() {
        localStorage.setItem('players', JSON.stringify(players));
    }

    function saveFieldPositions() {
        localStorage.setItem('fieldPositions', JSON.stringify(fieldPositions));
    }

    function loadPlayers() {
        playerList.innerHTML = '';
        players.forEach(player => addPlayerToList(player));
    }

    function addPlayerToList(player) {
        const playerCard = document.createElement('div');
        playerCard.className = 'player-card';
        playerCard.draggable = true;
        playerCard.dataset.id = player.id;
        
        // Check if player is in field
        const isInField = Object.values(fieldPositions).includes(player.id);
        if (isInField) {
            playerCard.classList.add('in-field');
            playerCard.draggable = false;
        }
        
        playerCard.innerHTML = `
            <img src="${player.photo}" alt="${player.name}" draggable="false">
            <div class="info">
                <div class="name">${player.name}</div>
                <div class="details">
                    <div class="number">#${player.number}</div>
                    <div class="position-badge">${player.position}</div>
                </div>
            </div>
        `;
        
        // Prevent default drag on child elements
        playerCard.querySelectorAll('*').forEach(child => {
            child.addEventListener('dragstart', (e) => e.preventDefault());
        });
        
        playerCard.addEventListener('dragstart', handleDragStart);
        playerCard.addEventListener('dragend', handleDragEnd);
        playerList.appendChild(playerCard);
    }

    function updatePlayerCards() {
        const cards = playerList.querySelectorAll('.player-card');
        cards.forEach(card => {
            const playerId = parseInt(card.dataset.id);
            const isInField = Object.values(fieldPositions).includes(playerId);
            
            if (isInField) {
                card.classList.add('in-field');
                card.draggable = false;
            } else {
                card.classList.remove('in-field');
                card.draggable = true;
            }
        });
    }

    // ==================== DRAG AND DROP ====================
    function handleDragStart(e) {
        draggedElement = e.target;
        const playerId = e.target.dataset.id;
        
        // Determine if dragging from bench or field
        if (e.target.classList.contains('player-card')) {
            dragSource = 'bench';
        } else if (e.target.classList.contains('player-pin')) {
            dragSource = 'field';
        }
        
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', playerId);
        e.target.style.opacity = '0.5';
    }

    function handleDragEnd(e) {
        e.target.style.opacity = '1';
        draggedElement = null;
        dragSource = null;
    }

    // ==================== FIELD POSITIONS ====================
    function createFieldPositions(positionsArray) {
        // Remove existing positions
        const existingPositions = footballField.querySelectorAll('.position');
        existingPositions.forEach(pos => pos.remove());

        positionsArray.forEach(pos => {
            const positionDiv = document.createElement('div');
            positionDiv.className = 'position';
            positionDiv.id = pos.id;
            positionDiv.style.top = pos.top;
            positionDiv.style.left = pos.left;
            positionDiv.dataset.label = pos.label;
            
            positionDiv.addEventListener('dragover', handleDragOver);
            positionDiv.addEventListener('drop', handleDrop);
            positionDiv.addEventListener('dragleave', handleDragLeave);
            
            footballField.appendChild(positionDiv);
        });
    }

    function loadFieldPositions() {
        Object.keys(fieldPositions).forEach(positionId => {
            const playerId = fieldPositions[positionId];
            const player = players.find(p => p.id === playerId);
            const position = document.getElementById(positionId);
            
            if (player && position) {
                addPlayerToPosition(player, position);
            }
        });
    }

    function handleDragOver(e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        const position = e.target.closest('.position');
        if (position && !position.classList.contains('occupied')) {
            position.style.borderColor = 'var(--accent-gold)';
            position.style.borderStyle = 'solid';
        }
    }

    function handleDragLeave(e) {
        const position = e.target.closest('.position');
        if (position) {
            position.style.borderColor = '';
            position.style.borderStyle = '';
        }
    }

    function handleDrop(e) {
        e.preventDefault();
        const position = e.target.closest('.position');
        
        if (!position) return;
        
        position.style.borderColor = '';
        position.style.borderStyle = '';
        
        const playerId = parseInt(e.dataTransfer.getData('text/plain'));
        const player = players.find(p => p.id === playerId);
        
        if (!player) return;

        // If dragging from field to field (repositioning)
        if (dragSource === 'field') {
            // Find and remove player from old position
            for (let posId in fieldPositions) {
                if (fieldPositions[posId] === playerId) {
                    delete fieldPositions[posId];
                    const oldPos = document.getElementById(posId);
                    if (oldPos) {
                        const oldPin = oldPos.querySelector('.player-pin');
                        if (oldPin) oldPin.remove();
                        oldPos.classList.remove('occupied');
                    }
                    break;
                }
            }
        }

        // Remove existing player from target position if any
        const existingPin = position.querySelector('.player-pin');
        if (existingPin) {
            const existingPlayerId = parseInt(existingPin.dataset.id);
            existingPin.remove();
            position.classList.remove('occupied');
            
            // Return existing player to bench
            delete fieldPositions[position.id];
            updatePlayerCards();
        }

        // Add player to new position
        fieldPositions[position.id] = playerId;
        addPlayerToPosition(player, position);
        saveFieldPositions();
        updatePlayerCards();
    }

    function addPlayerToPosition(player, position) {
        // Remove existing pin if any
        const existingPin = position.querySelector('.player-pin');
        if (existingPin) existingPin.remove();

        const pin = document.createElement('div');
        pin.className = 'player-pin';
        pin.draggable = true;
        pin.dataset.id = player.id;
        pin.dataset.positionId = position.id;
        
        // Simple view: only photo, name, and number
        pin.innerHTML = `
            <div class="pin-photo">
                <img src="${player.photo}" alt="${player.name}" draggable="false">
                <div class="pin-number">${player.number}</div>
            </div>
            <div class="pin-name">${player.name.split(' ')[0]}</div>
        `;
        
        // Prevent default drag on child elements
        pin.querySelectorAll('*').forEach(child => {
            child.addEventListener('dragstart', (e) => e.preventDefault());
            child.style.pointerEvents = 'none';
        });
        
        pin.addEventListener('click', () => openPlayerModal(player, position.id));
        pin.addEventListener('dragstart', handleDragStart);
        pin.addEventListener('dragend', handleDragEnd);
        
        position.appendChild(pin);
        position.classList.add('occupied');
    }

    // ==================== MODAL ====================
    function openPlayerModal(player, positionId) {
        const posLabel = document.getElementById(positionId)?.dataset.label || 'N/A';
        
        document.getElementById('modal-player-photo').src = player.photo;
        document.getElementById('modal-player-number').textContent = player.number;
        document.getElementById('modal-player-name').textContent = player.name;
        document.getElementById('modal-player-position').textContent = player.position;
        document.getElementById('modal-player-age').textContent = player.age + ' años';
        document.getElementById('modal-player-favorite').textContent = player.favoritePosition;
        document.getElementById('modal-player-goals').textContent = player.goals;
        document.getElementById('modal-field-position').textContent = posLabel;
        
        modal.dataset.playerId = player.id;
        modal.dataset.positionId = positionId;
        modal.classList.add('active');
    }

    function closeModal() {
        modal.classList.remove('active');
    }

    function returnPlayerToBench() {
        const playerId = parseInt(modal.dataset.playerId);
        const positionId = modal.dataset.positionId;
        
        // Remove from field
        delete fieldPositions[positionId];
        saveFieldPositions();
        
        // Remove pin from position
        const position = document.getElementById(positionId);
        if (position) {
            const pin = position.querySelector('.player-pin');
            if (pin) pin.remove();
            position.classList.remove('occupied');
        }
        
        // Update player cards
        updatePlayerCards();
        closeModal();
    }
});