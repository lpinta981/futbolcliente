// ==================== FOOTBALL LINEUP APP WITH SUPABASE ====================
// Modern and elegant football lineup management system with Supabase backend

document.addEventListener('DOMContentLoaded', async () => {
    // ==================== STATE MANAGEMENT ====================
    let players = [];
    let fieldPositions = {};
    let matchInfo = {
        homeTeam: 'TUPAK RANTINA FC',
        awayTeam: '',
        date: '',
        time: '',
        location: '',
        formation: '4-4-2'
    };
    let sponsors = [];
    let draggedElement = null;
    let dragSource = null; // 'bench' or 'field'
    let currentMatchId = null; // ID del partido activo en Supabase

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
    const sponsorInfoInput = document.getElementById('sponsor-info');
    
    // Reset button
    const resetBtn = document.getElementById('reset-btn');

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
    await init();

    async function init() {
        // Verificar conexión con Supabase
        console.log('🔄 Iniciando conexión con Supabase...');
        const connected = await window.supabaseAPI.verificarConexion();
        
        if (!connected) {
            customAlert.error('Error al conectar con Supabase. Verifica tu configuración.');
            return;
        }

        setupEventListeners();
        createFieldPositions(formations['4-4-2']);
        
        // Cargar datos desde Supabase
        await loadPlayersFromDB();
        await loadMatchInfoFromDB();
        await loadSponsorsFromDB();
        await loadAlineacionFromDB();
        
        updatePlayerCards();
        updateSponsorsDocker();
        
        console.log('✅ Aplicación inicializada correctamente');
    }

    // ==================== EVENT LISTENERS ====================
    function setupEventListeners() {
        // Player form
        playerForm.addEventListener('submit', handleFormSubmit);
        formationSelect.addEventListener('change', handleFormationChange);
        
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
        
        // Reset button
        resetBtn.addEventListener('click', handleReset);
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

    // ==================== PLAYER MANAGEMENT WITH SUPABASE ====================
    async function handleFormSubmit(e) {
        e.preventDefault();
        
        const name = document.getElementById('player-name').value.trim();
        const number = parseInt(document.getElementById('player-number').value);
        const age = parseInt(document.getElementById('player-age').value);
        const position = document.getElementById('player-position').value;
        const favoritePosition = document.getElementById('player-favorite-position').value.trim();
        const goals = parseInt(document.getElementById('player-goals').value);
        const photoInput = document.getElementById('player-photo').value.trim();

        // Validate duplicate number
        if (players.some(p => p.numero === number)) {
            customAlert.warning(`Ya existe un jugador con el número ${number}`);
            return;
        }

        // Validar que sea una URL válida
        if (!photoInput.startsWith('http://') && !photoInput.startsWith('https://')) {
            customAlert.error('Por favor ingresa una URL válida para la foto (debe comenzar con http:// o https://');
            return;
        }

        const playerData = {
            nombre: name,
            numero: number,
            edad: age,
            posicion: position,
            posicion_favorita: favoritePosition,
            goles: goals,
            foto_url: photoInput
        };

        // Guardar en Supabase
        const result = await window.supabaseAPI.agregarJugador(playerData);
        
        if (result.success) {
            customAlert.success('Jugador agregado correctamente');
            await loadPlayersFromDB();
            playerForm.reset();
        } else {
            customAlert.error(`Error al agregar jugador: ${result.error}`);
        }
    }

    async function loadPlayersFromDB() {
        const result = await window.supabaseAPI.obtenerJugadores();
        
        if (result.success) {
            players = result.data;
            displayPlayers();
        } else {
            console.error('Error cargando jugadores:', result.error);
        }
    }

    function displayPlayers() {
        playerList.innerHTML = '';
        players.forEach(player => addPlayerToList(player));
    }

    function addPlayerToList(player) {
        const playerCard = document.createElement('div');
        playerCard.className = 'player-card';
        playerCard.draggable = true;
        playerCard.dataset.id = player.id;
        
        // Check if player is in field
        const isInField = player.en_campo;
        if (isInField) {
            playerCard.classList.add('in-field');
            playerCard.draggable = false;
        }
        
        playerCard.innerHTML = `
            <img src="${player.foto_url}" alt="${player.nombre}" draggable="false" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27100%27 height=%27100%27%3E%3Crect fill=%27%23ddd%27 width=%27100%27 height=%27100%27/%3E%3Ctext fill=%27%23999%27 x=%2750%25%27 y=%2750%25%27 text-anchor=%27middle%27 dy=%27.3em%27%3ENo Image%3C/text%3E%3C/svg%3E'">
            <div class="info">
                <div class="name">${player.nombre}</div>
                <div class="details">
                    <div class="number">#${player.numero}</div>
                    <div class="position-badge">${player.posicion}</div>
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
            const playerId = card.dataset.id;
            const player = players.find(p => p.id === playerId);
            const isInField = player?.en_campo || false;
            
            if (isInField) {
                card.classList.add('in-field');
                card.draggable = false;
            } else {
                card.classList.remove('in-field');
                card.draggable = true;
            }
        });
    }

    // ==================== MATCH INFO WITH SUPABASE ====================
    async function handleMatchFormSubmit(e) {
        e.preventDefault();
        
        const matchData = {
            equipo_local: document.getElementById('home-team').value.trim(),
            equipo_visitante: document.getElementById('away-team').value.trim(),
            fecha: document.getElementById('match-date').value,
            hora: document.getElementById('match-time').value,
            estadio: document.getElementById('match-location').value.trim(),
            formacion: formationSelect.value
        };
        
        const result = await window.supabaseAPI.guardarPartido(matchData);
        
        if (result.success) {
            customAlert.success('Información del partido guardada correctamente');
            await loadMatchInfoFromDB();
        } else {
            customAlert.error(`Error al guardar partido: ${result.error}`);
        }
    }

    async function loadMatchInfoFromDB() {
        const result = await window.supabaseAPI.obtenerPartidoActivo();
        
        if (result.success && result.data) {
            matchInfo = {
                homeTeam: result.data.equipo_local,
                awayTeam: result.data.equipo_visitante,
                date: result.data.fecha,
                time: result.data.hora,
                location: result.data.estadio,
                formation: result.data.formacion
            };
            currentMatchId = result.data.id;
            
            // Actualizar formulario
            document.getElementById('home-team').value = matchInfo.homeTeam;
            document.getElementById('away-team').value = matchInfo.awayTeam;
            document.getElementById('match-date').value = matchInfo.date;
            document.getElementById('match-time').value = matchInfo.time;
            document.getElementById('match-location').value = matchInfo.location;
            formationSelect.value = matchInfo.formation;
            
            displayMatchInfo();
        }
    }

    function displayMatchInfo() {
        document.getElementById('display-home-team').textContent = matchInfo.homeTeam || 'TUPAK RANTINA FC';
        document.getElementById('display-away-team').textContent = matchInfo.awayTeam || '---';
        document.getElementById('display-match-date').textContent = matchInfo.date || '---';
        document.getElementById('display-match-time').textContent = matchInfo.time || '---';
        document.getElementById('display-match-location').textContent = matchInfo.location || '---';
    }

    // ==================== SPONSORS WITH SUPABASE ====================
    async function handleSponsorFormSubmit(e) {
        e.preventDefault();
        
        const name = document.getElementById('sponsor-name').value.trim();
        const logoInput = document.getElementById('sponsor-logo').value.trim();
        const info = document.getElementById('sponsor-info').value.trim();

        // Validar que sea una URL válida
        if (!logoInput.startsWith('http://') && !logoInput.startsWith('https://')) {
            customAlert.error('Por favor ingresa una URL válida para el logo');
            return;
        }

        const sponsorData = {
            nombre: name,
            logo_url: logoInput,
            info: info,
            orden: sponsors.length
        };

        const result = await window.supabaseAPI.agregarPatrocinador(sponsorData);
        
        if (result.success) {
            customAlert.success('Patrocinador agregado correctamente');
            await loadSponsorsFromDB();
            updateSponsorsDocker();
            sponsorForm.reset();
        } else {
            customAlert.error(`Error al agregar patrocinador: ${result.error}`);
        }
    }

    async function loadSponsorsFromDB() {
        const result = await window.supabaseAPI.obtenerPatrocinadores();
        
        if (result.success) {
            sponsors = result.data;
            displaySponsors();
        } else {
            console.error('Error cargando patrocinadores:', result.error);
        }
    }

    function displaySponsors() {
        sponsorsList.innerHTML = '';
        sponsors.forEach(sponsor => addSponsorToList(sponsor));
    }

    function addSponsorToList(sponsor) {
        const sponsorItem = document.createElement('div');
        sponsorItem.className = 'sponsor-item';
        sponsorItem.dataset.id = sponsor.id;
        
        const isVisible = sponsor.visible !== false;
        
        sponsorItem.innerHTML = `
            <img src="${sponsor.logo_url}" alt="${sponsor.nombre}" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27100%27 height=%27100%27%3E%3Crect fill=%27%23ddd%27 width=%27100%27 height=%27100%27/%3E%3Ctext fill=%27%23999%27 x=%2750%25%27 y=%2750%25%27 text-anchor=%27middle%27 dy=%27.3em%27%3ENo Logo%3C/text%3E%3C/svg%3E'">
            <div class="sponsor-info-container">
                <div class="sponsor-name">${sponsor.nombre}</div>
                ${sponsor.info ? `<div class="sponsor-description">${sponsor.info}</div>` : ''}
            </div>
            <div class="sponsor-actions">
                <button class="btn-toggle ${!isVisible ? 'inactive' : ''}" onclick="toggleSponsorVisibility('${sponsor.id}')" title="${isVisible ? 'Ocultar del docker' : 'Mostrar en docker'}">
                    <i class="fas ${isVisible ? 'fa-eye' : 'fa-eye-slash'}"></i>
                </button>
                <button class="btn-delete" onclick="deleteSponsor('${sponsor.id}')" title="Eliminar patrocinador">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        
        sponsorsList.appendChild(sponsorItem);
    }

    async function updateSponsorsDocker() {
        sponsorsDocker.innerHTML = '';
        
        // Obtener solo patrocinadores visibles
        const result = await window.supabaseAPI.obtenerPatrocinadoresVisibles();
        
        if (!result.success || result.data.length === 0) {
            sponsorsDocker.classList.remove('active');
            rightPanel.classList.remove('has-docker');
            return;
        }
        
        result.data.forEach(sponsor => {
            const container = document.createElement('div');
            container.className = 'sponsor-logo-container';
            
            const logo = document.createElement('img');
            logo.src = sponsor.logo_url;
            logo.alt = sponsor.nombre;
            logo.className = 'sponsor-logo';
            logo.title = sponsor.info || sponsor.nombre;
            logo.style.cursor = 'pointer';
            logo.onerror = function() {
                this.src = 'data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27100%27 height=%2750%27%3E%3Crect fill=%27%23ddd%27 width=%27100%27 height=%2750%27/%3E%3Ctext fill=%27%23999%27 x=%2750%25%27 y=%2750%25%27 text-anchor=%27middle%27 dy=%27.3em%27%3ELogo%3C/text%3E%3C/svg%3E';
            };
            
            // Agregar click para abrir modal
            logo.addEventListener('click', () => openSponsorModal(sponsor));
            
            container.appendChild(logo);
            sponsorsDocker.appendChild(container);
        });
        
        sponsorsDocker.classList.add('active');
        rightPanel.classList.add('has-docker');
    }

    // Make deleteSponsor global
    window.deleteSponsor = async function(sponsorId) {
        customAlert.confirm(
            '¿Estás seguro de eliminar este patrocinador?',
            async () => {
                const result = await window.supabaseAPI.eliminarPatrocinador(sponsorId);
                
                if (result.success) {
                    customAlert.success('Patrocinador eliminado');
                    await loadSponsorsFromDB();
                    updateSponsorsDocker();
                } else {
                    customAlert.error(`Error al eliminar: ${result.error}`);
                }
            }
        );
    };

    // Toggle visibilidad de patrocinador
    window.toggleSponsorVisibility = async function(sponsorId) {
        const result = await window.supabaseAPI.toggleVisibilidadPatrocinador(sponsorId);
        
        if (result.success) {
            await loadSponsorsFromDB();
            await updateSponsorsDocker();
            const isVisible = result.data.visible;
            customAlert.info(isVisible ? 'Patrocinador visible en el docker' : 'Patrocinador oculto del docker');
        } else {
            customAlert.error(`Error al cambiar visibilidad: ${result.error}`);
        }
    };

    // ==================== RESET FUNCTIONALITY ====================
    async function handleReset() {
        customAlert.confirm(
            '¿Estás seguro de resetear el partido? Esto limpiará la información del partido, devolverá todos los jugadores a la banca y ocultará los patrocinadores.',
            async () => {
                try {
                    // PASO 1: Obtener partido activo
                    const partido = await window.supabaseAPI.obtenerPartidoActivo();
                    
                    // PASO 2: Devolver todos los jugadores a la banca ANTES de desactivar el partido
                    // Esto asegura que removerJugadorAlineacion funcione correctamente
                    for (const player of players) {
                        if (player.en_campo) {
                            await window.supabaseAPI.removerJugadorAlineacion(player.id);
                        }
                    }
                    
                    // PASO 3: Desactivar el partido después de limpiar la alineación
                    if (partido.success && partido.data) {
                        await window.supabaseAPI.actualizarPartido(partido.data.id, { activo: false });
                    }
                    
                    // PASO 4: Asegurar que todos los jugadores estén marcados como fuera del campo
                    // Esto es una medida de seguridad por si algo falló arriba
                    await window.supabaseAPI.resetearTodosJugadores();
                    
                    // PASO 5: Ocultar todos los patrocinadores
                    await window.supabaseAPI.ocultarTodosPatrocinadores();
                    
                    // PASO 6: Limpiar estado local
                    fieldPositions = {};
                    currentMatchId = null;
                    matchInfo = {
                        homeTeam: 'TUPAK RANTINA FC',
                        awayTeam: '',
                        date: '',
                        time: '',
                        location: '',
                        formation: '4-4-2'
                    };
                    
                    // PASO 7: Limpiar campo visual
                    const positions = footballField.querySelectorAll('.position');
                    positions.forEach(pos => {
                        const pin = pos.querySelector('.player-pin');
                        if (pin) pin.remove();
                        pos.classList.remove('occupied');
                    });
                    
                    // PASO 8: Recargar datos frescos de la base de datos
                    await loadPlayersFromDB();
                    await loadSponsorsFromDB();
                    updatePlayerCards();
                    updateSponsorsDocker();
                    displayMatchInfo();
                    
                    // PASO 9: Limpiar formulario
                    matchForm.reset();
                    formationSelect.value = '4-4-2';
                    
                    customAlert.success('Partido reseteado correctamente');
                } catch (error) {
                    console.error('Error en reset:', error);
                    customAlert.error(`Error al resetear: ${error.message}`);
                }
            },
            () => {
                customAlert.info('Reset cancelado');
            }
        );
    }

    async function handleFormationChange(e) {
        const formation = e.target.value;
        
        // Actualizar formación en la base de datos
        if (currentMatchId) {
            await window.supabaseAPI.actualizarFormacion(formation);
        }
        
        // Clear current positions
        fieldPositions = {};
        createFieldPositions(formations[formation]);
        
        // Remover todos los jugadores del campo
        for (const player of players) {
            if (player.en_campo) {
                await window.supabaseAPI.removerJugadorAlineacion(player.id);
            }
        }
        
        await loadPlayersFromDB();
        updatePlayerCards();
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

    async function loadAlineacionFromDB() {
        const result = await window.supabaseAPI.obtenerAlineacion();
        
        if (result.success && result.data) {
            for (const alineacion of result.data) {
                const player = alineacion.jugador;
                const positionId = alineacion.posicion_campo;
                const position = document.getElementById(positionId);
                
                if (player && position) {
                    fieldPositions[positionId] = player.id;
                    addPlayerToPosition(player, position);
                }
            }
        }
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

    async function handleDrop(e) {
        e.preventDefault();
        const position = e.target.closest('.position');
        
        if (!position) return;
        
        position.style.borderColor = '';
        position.style.borderStyle = '';
        
        const playerId = e.dataTransfer.getData('text/plain');
        const player = players.find(p => p.id === playerId);
        
        if (!player) return;

        // If dragging from field to field (repositioning)
        if (dragSource === 'field') {
            // Remove from old position
            await window.supabaseAPI.removerJugadorAlineacion(playerId);
            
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
            const existingPlayerId = existingPin.dataset.id;
            await window.supabaseAPI.removerJugadorAlineacion(existingPlayerId);
            existingPin.remove();
            position.classList.remove('occupied');
            delete fieldPositions[position.id];
        }

        // Add player to new position
        const result = await window.supabaseAPI.agregarJugadorAlineacion(playerId, position.id);
        
        if (result.success) {
            fieldPositions[position.id] = playerId;
            addPlayerToPosition(player, position);
            await loadPlayersFromDB();
            updatePlayerCards();
        } else {
            customAlert.error(`Error al agregar jugador a la alineación: ${result.error}`);
        }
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
                <img src="${player.foto_url}" alt="${player.nombre}" draggable="false" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27100%27 height=%27100%27%3E%3Crect fill=%27%23ddd%27 width=%27100%27 height=%27100%27/%3E%3Ctext fill=%27%23999%27 x=%2750%25%27 y=%2750%25%27 text-anchor=%27middle%27 dy=%27.3em%27%3E?%3C/text%3E%3C/svg%3E'">
                <div class="pin-number">${player.numero}</div>
            </div>
            <div class="pin-name">${player.nombre.split(' ')[0]}</div>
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
        
        document.getElementById('modal-player-photo').src = player.foto_url;
        document.getElementById('modal-player-number').textContent = player.numero;
        document.getElementById('modal-player-name').textContent = player.nombre;
        document.getElementById('modal-player-position').textContent = player.posicion;
        document.getElementById('modal-player-age').textContent = player.edad + ' años';
        document.getElementById('modal-player-favorite').textContent = player.posicion_favorita;
        document.getElementById('modal-player-goals').textContent = player.goles;
        document.getElementById('modal-field-position').textContent = posLabel;
        
        modal.dataset.playerId = player.id;
        modal.dataset.positionId = positionId;
        modal.classList.add('active');
    }

    function closeModal() {
        modal.classList.remove('active');
    }

    // ==================== SPONSOR MODAL ====================
    const sponsorModal = document.getElementById('sponsor-modal');
    const sponsorModalOverlay = sponsorModal?.querySelector('.modal-overlay');
    const sponsorModalClose = sponsorModal?.querySelector('.modal-close');

    function openSponsorModal(sponsor) {
        document.getElementById('modal-sponsor-logo').src = sponsor.logo_url;
        document.getElementById('modal-sponsor-name').textContent = sponsor.nombre;
        document.getElementById('modal-sponsor-description').textContent = sponsor.info || 'Sin información adicional';
        
        sponsorModal.classList.add('active');
    }

    function closeSponsorModal() {
        sponsorModal.classList.remove('active');
    }

    // Event listeners para el modal de patrocinadores
    if (sponsorModalOverlay) {
        sponsorModalOverlay.addEventListener('click', closeSponsorModal);
    }
    
    if (sponsorModalClose) {
        sponsorModalClose.addEventListener('click', closeSponsorModal);
    }

    // Cerrar modal con tecla Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeModal();
            closeSponsorModal();
        }
    });

    async function returnPlayerToBench() {
        const playerId = modal.dataset.playerId;
        const positionId = modal.dataset.positionId;
        
        // Remove from field in Supabase
        const result = await window.supabaseAPI.removerJugadorAlineacion(playerId);
        
        if (result.success) {
            // Remove from local field positions
            delete fieldPositions[positionId];
            
            // Remove pin from position
            const position = document.getElementById(positionId);
            if (position) {
                const pin = position.querySelector('.player-pin');
                if (pin) pin.remove();
                position.classList.remove('occupied');
            }
            
            // Reload players to update state
            await loadPlayersFromDB();
            updatePlayerCards();
            closeModal();
        } else {
            customAlert.error(`Error al devolver jugador: ${result.error}`);
        }
    }
});
