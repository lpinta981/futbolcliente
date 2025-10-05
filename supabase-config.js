// ============================================================
// CONFIGURACIÓN DE SUPABASE
// Archivo de configuración con credenciales y cliente
// ============================================================

// Credenciales de Supabase
const SUPABASE_URL = 'https://lpsupabase.luispinta.com';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.ewogICJyb2xlIjogImFub24iLAogICJpc3MiOiAic3VwYWJhc2UiLAogICJpYXQiOiAxNzE1MDUwODAwLAogICJleHAiOiAxODcyODE3MjAwCn0.bZRDLg2HoJKCXPp_B6BD5s-qcZM6-NrKO8qtxBtFGTk';

// Inicializar cliente de Supabase
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ============================================================
// FUNCIONES DE API PARA JUGADORES
// ============================================================

// Obtener todos los jugadores
async function obtenerJugadores() {
    try {
        const { data, error } = await supabase
            .from('jugadores')
            .select('*')
            .order('created_at', { ascending: false });
        
        if (error) throw error;
        return { success: true, data };
    } catch (error) {
        console.error('Error obteniendo jugadores:', error);
        return { success: false, error: error.message };
    }
}

// Agregar nuevo jugador
async function agregarJugador(jugador) {
    try {
        const { data, error } = await supabase
            .from('jugadores')
            .insert([{
                nombre: jugador.nombre,
                numero: jugador.numero,
                edad: jugador.edad,
                posicion: jugador.posicion,
                posicion_favorita: jugador.posicion_favorita,
                goles: jugador.goles || 0,
                foto_url: jugador.foto_url,
                en_campo: false
            }])
            .select();
        
        if (error) throw error;
        return { success: true, data: data[0] };
    } catch (error) {
        console.error('Error agregando jugador:', error);
        return { success: false, error: error.message };
    }
}

// Actualizar jugador
async function actualizarJugador(id, cambios) {
    try {
        const { data, error } = await supabase
            .from('jugadores')
            .update(cambios)
            .eq('id', id)
            .select();
        
        if (error) throw error;
        return { success: true, data: data[0] };
    } catch (error) {
        console.error('Error actualizando jugador:', error);
        return { success: false, error: error.message };
    }
}

// Eliminar jugador
async function eliminarJugador(id) {
    try {
        const { error } = await supabase
            .from('jugadores')
            .delete()
            .eq('id', id);
        
        if (error) throw error;
        return { success: true };
    } catch (error) {
        console.error('Error eliminando jugador:', error);
        return { success: false, error: error.message };
    }
}

// Resetear todos los jugadores (devolver a la banca)
async function resetearTodosJugadores() {
    try {
        const { data, error } = await supabase
            .from('jugadores')
            .update({ 
                en_campo: false, 
                posicion_campo: null 
            })
            .eq('en_campo', true)
            .select();
        
        if (error) throw error;
        return { success: true, data };
    } catch (error) {
        console.error('Error reseteando jugadores:', error);
        return { success: false, error: error.message };
    }
}

// ============================================================
// FUNCIONES DE API PARA PATROCINADORES
// ============================================================

// Obtener todos los patrocinadores
async function obtenerPatrocinadores() {
    try {
        const { data, error } = await supabase
            .from('patrocinadores')
            .select('*')
            .eq('activo', true)
            .order('orden', { ascending: true });
        
        if (error) throw error;
        return { success: true, data };
    } catch (error) {
        console.error('Error obteniendo patrocinadores:', error);
        return { success: false, error: error.message };
    }
}

// Obtener patrocinadores visibles (para el docker)
async function obtenerPatrocinadoresVisibles() {
    try {
        const { data, error } = await supabase
            .from('patrocinadores')
            .select('*')
            .eq('activo', true)
            .eq('visible', true)
            .order('orden', { ascending: true });
        
        if (error) throw error;
        return { success: true, data };
    } catch (error) {
        console.error('Error obteniendo patrocinadores visibles:', error);
        return { success: false, error: error.message };
    }
}

// Agregar nuevo patrocinador
async function agregarPatrocinador(patrocinador) {
    try {
        // Preparar datos - solo incluir campos que existen en la tabla
        const insertData = {
            nombre: patrocinador.nombre,
            logo_url: patrocinador.logo_url,
            orden: patrocinador.orden || 0,
            activo: true,
            visible: true
        };
        
        // Agregar info solo si existe y no está vacío
        if (patrocinador.info) {
            insertData.info = patrocinador.info;
        }
        
        const { data, error } = await supabase
            .from('patrocinadores')
            .insert([insertData])
            .select();
        
        if (error) throw error;
        return { success: true, data: data[0] };
    } catch (error) {
        console.error('Error agregando patrocinador:', error);
        return { success: false, error: error.message || error };
    }
}

// Actualizar patrocinador
async function actualizarPatrocinador(id, cambios) {
    try {
        const { data, error } = await supabase
            .from('patrocinadores')
            .update(cambios)
            .eq('id', id)
            .select();
        
        if (error) throw error;
        return { success: true, data: data[0] };
    } catch (error) {
        console.error('Error actualizando patrocinador:', error);
        return { success: false, error: error.message };
    }
}

// Toggle visibilidad del patrocinador
async function toggleVisibilidadPatrocinador(id) {
    try {
        // Obtener estado actual
        const { data: current, error: fetchError } = await supabase
            .from('patrocinadores')
            .select('visible')
            .eq('id', id)
            .single();
        
        if (fetchError) throw fetchError;
        
        // Invertir visibilidad
        const { data, error } = await supabase
            .from('patrocinadores')
            .update({ visible: !current.visible })
            .eq('id', id)
            .select();
        
        if (error) throw error;
        return { success: true, data: data[0] };
    } catch (error) {
        console.error('Error toggle visibilidad patrocinador:', error);
        return { success: false, error: error.message };
    }
}

// Ocultar todos los patrocinadores
async function ocultarTodosPatrocinadores() {
    try {
        const { error } = await supabase
            .from('patrocinadores')
            .update({ visible: false })
            .eq('activo', true);
        
        if (error) throw error;
        return { success: true };
    } catch (error) {
        console.error('Error ocultando patrocinadores:', error);
        return { success: false, error: error.message };
    }
}

// Eliminar patrocinador
async function eliminarPatrocinador(id) {
    try {
        const { error } = await supabase
            .from('patrocinadores')
            .delete()
            .eq('id', id);
        
        if (error) throw error;
        return { success: true };
    } catch (error) {
        console.error('Error eliminando patrocinador:', error);
        return { success: false, error: error.message };
    }
}

// ============================================================
// FUNCIONES DE API PARA PARTIDOS
// ============================================================

// Obtener partido activo
async function obtenerPartidoActivo() {
    try {
        const { data, error } = await supabase
            .from('partidos')
            .select('*')
            .eq('activo', true)
            .single();
        
        if (error && error.code !== 'PGRST116') throw error; // PGRST116 = no rows
        return { success: true, data };
    } catch (error) {
        console.error('Error obteniendo partido activo:', error);
        return { success: false, error: error.message };
    }
}

// Crear o actualizar partido
async function guardarPartido(partido) {
    try {
        // Primero desactivar todos los partidos
        await supabase
            .from('partidos')
            .update({ activo: false })
            .eq('activo', true);

        // Luego crear el nuevo partido
        const { data, error } = await supabase
            .from('partidos')
            .insert([{
                equipo_local: partido.equipo_local,
                equipo_visitante: partido.equipo_visitante,
                fecha: partido.fecha,
                hora: partido.hora,
                estadio: partido.estadio,
                formacion: partido.formacion || '4-4-2',
                activo: true
            }])
            .select();
        
        if (error) throw error;
        return { success: true, data: data[0] };
    } catch (error) {
        console.error('Error guardando partido:', error);
        return { success: false, error: error.message };
    }
}

// Actualizar formación del partido activo
async function actualizarFormacion(formacion) {
    try {
        const { data, error } = await supabase
            .from('partidos')
            .update({ formacion })
            .eq('activo', true)
            .select();
        
        if (error) throw error;
        return { success: true, data: data[0] };
    } catch (error) {
        console.error('Error actualizando formación:', error);
        return { success: false, error: error.message };
    }
}

// Actualizar partido
async function actualizarPartido(id, cambios) {
    try {
        const { data, error } = await supabase
            .from('partidos')
            .update(cambios)
            .eq('id', id)
            .select();
        
        if (error) throw error;
        return { success: true, data: data[0] };
    } catch (error) {
        console.error('Error actualizando partido:', error);
        return { success: false, error: error.message };
    }
}

// ============================================================
// FUNCIONES DE API PARA ALINEACIONES
// ============================================================

// Obtener alineación del partido activo
async function obtenerAlineacion() {
    try {
        // Primero obtener el partido activo
        const partido = await obtenerPartidoActivo();
        if (!partido.success || !partido.data) {
            return { success: true, data: [] };
        }

        // Obtener alineación con datos de jugadores
        const { data, error } = await supabase
            .from('alineaciones')
            .select(`
                *,
                jugador:jugadores(*)
            `)
            .eq('partido_id', partido.data.id)
            .order('orden', { ascending: true });
        
        if (error) throw error;
        return { success: true, data };
    } catch (error) {
        console.error('Error obteniendo alineación:', error);
        return { success: false, error: error.message };
    }
}

// Agregar jugador a la alineación
async function agregarJugadorAlineacion(jugadorId, posicionCampo) {
    try {
        // Obtener partido activo
        const partido = await obtenerPartidoActivo();
        if (!partido.success || !partido.data) {
            throw new Error('No hay partido activo');
        }

        const { data, error } = await supabase
            .from('alineaciones')
            .insert([{
                partido_id: partido.data.id,
                jugador_id: jugadorId,
                posicion_campo: posicionCampo,
                titular: true
            }])
            .select();
        
        if (error) throw error;

        // Actualizar jugador como en campo
        await actualizarJugador(jugadorId, { 
            en_campo: true, 
            posicion_campo: posicionCampo 
        });

        return { success: true, data: data[0] };
    } catch (error) {
        console.error('Error agregando jugador a alineación:', error);
        return { success: false, error: error.message };
    }
}

// Remover jugador de la alineación
async function removerJugadorAlineacion(jugadorId) {
    try {
        // Obtener partido activo
        const partido = await obtenerPartidoActivo();
        if (!partido.success || !partido.data) {
            throw new Error('No hay partido activo');
        }

        const { error } = await supabase
            .from('alineaciones')
            .delete()
            .eq('partido_id', partido.data.id)
            .eq('jugador_id', jugadorId);
        
        if (error) throw error;

        // Actualizar jugador como fuera de campo
        await actualizarJugador(jugadorId, { 
            en_campo: false, 
            posicion_campo: null 
        });

        return { success: true };
    } catch (error) {
        console.error('Error removiendo jugador de alineación:', error);
        return { success: false, error: error.message };
    }
}

// ============================================================
// UTILIDADES
// ============================================================

// Verificar conexión con Supabase
async function verificarConexion() {
    try {
        const { data, error } = await supabase
            .from('jugadores')
            .select('count')
            .limit(1);
        
        if (error) throw error;
        console.log('✅ Conexión con Supabase exitosa');
        return true;
    } catch (error) {
        console.error('❌ Error de conexión con Supabase:', error);
        return false;
    }
}

// Exportar funciones para uso en otros archivos
window.supabaseAPI = {
    // Jugadores
    obtenerJugadores,
    agregarJugador,
    actualizarJugador,
    eliminarJugador,
    resetearTodosJugadores,
    
    // Patrocinadores
    obtenerPatrocinadores,
    obtenerPatrocinadoresVisibles,
    agregarPatrocinador,
    actualizarPatrocinador,
    toggleVisibilidadPatrocinador,
    ocultarTodosPatrocinadores,
    eliminarPatrocinador,
    
    // Partidos
    obtenerPartidoActivo,
    guardarPartido,
    actualizarFormacion,
    actualizarPartido,
    
    // Alineaciones
    obtenerAlineacion,
    agregarJugadorAlineacion,
    removerJugadorAlineacion,
    
    // Utilidades
    verificarConexion
};
