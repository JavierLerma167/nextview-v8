// search.js
// Agregar al inicio de search.js
let currentSearchTerm = '';

async function performSearch() {
    const searchTerm = document.getElementById('searchInput').value.trim();
    currentSearchTerm = searchTerm;

    if (!searchTerm) {
        alert('Por favor ingresa un término de búsqueda');
        return;
    }

    // Mostrar carga
    const mainContent = document.querySelector('.main-content');
    mainContent.innerHTML = `
        <section class="content-section">
            <h2>Buscando "${searchTerm}"...</h2>
            <div class="loading-spinner"></div>
        </section>
    `;

    try {
        // Buscar con timeout para evitar muchas solicitudes
        await new Promise(resolve => setTimeout(resolve, 300));

        // Si el término de búsqueda cambió mientras esperábamos, cancelar
        if (currentSearchTerm !== searchTerm) return;

        const { data, error } = await supabase
            .from('contenido')
            .select('*')
            .ilike('titulo', `%${searchTerm}%`);

        if (error) throw error;

        // Si el término de búsqueda cambió mientras buscábamos, cancelar
        if (currentSearchTerm !== searchTerm) return;

        displaySearchResults(data);
    } catch (err) {
        console.error('Error en la búsqueda:', err);

        // Si el término de búsqueda cambió mientras ocurría el error, cancelar
        if (currentSearchTerm !== searchTerm) return;

        mainContent.innerHTML = `
            <section class="content-section">
                <h2>Error en la búsqueda</h2>
                <p>Ocurrió un error al buscar contenido. Por favor intenta nuevamente.</p>
            </section>
        `;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    // Configurar la barra de búsqueda en todas las páginas que la tengan
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');

    if (searchInput && searchBtn) {
        // Evento para el botón de búsqueda
        searchBtn.addEventListener('click', performSearch);

        // Evento para la tecla Enter
        searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
    }
});

async function performSearch() {
    const searchTerm = document.getElementById('searchInput').value.trim();

    if (!searchTerm) {
        alert('Por favor ingresa un término de búsqueda');
        return;
    }

    try {
        // Buscar en la tabla contenido por título (insensible a mayúsculas/minúsculas)
        const { data, error } = await supabase
            .from('contenido')
            .select('*')
            .ilike('titulo', `%${searchTerm}%`);

        if (error) throw error;

        // Mostrar resultados (esta función la implementaremos después)
        displaySearchResults(data);
    } catch (err) {
        console.error('Error en la búsqueda:', err);
        alert('Error al realizar la búsqueda');
    }
}

function displaySearchResults(results) {
    const mainContent = document.querySelector('.main-content');

    if (!results || results.length === 0) {
        mainContent.innerHTML = `
            <section class="content-section">
                <h2>No se encontraron resultados</h2>
                <p>No encontramos contenido que coincida con tu búsqueda.</p>
            </section>
        `;
        return;
    }

    // Agrupar por tipo (película/serie)
    const movies = results.filter(item => item.tipo === 'pelicula');
    const series = results.filter(item => item.tipo === 'serie');

    let html = `
        <section class="content-section">
            <h2>Resultados de búsqueda para "${document.getElementById('searchInput').value}"</h2>
    `;

    if (movies.length > 0) {
        html += `
            <h3>Películas</h3>
            <div class="content-grid">
                ${movies.map(movie => `
                    <div class="content-card" onclick="location.href='detail.html?id=${movie.id}'">
                        <img src="${movie.poster_url}" alt="${movie.titulo}" />
                        <div class="card-info">
                            <h3>${movie.titulo}</h3>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    if (series.length > 0) {
        html += `
            <h3>Series</h3>
            <div class="content-grid">
                ${series.map(serie => `
                    <div class="content-card" onclick="location.href='detail.html?id=${serie.id}'">
                        <img src="${serie.poster_url}" alt="${serie.titulo}" />
                        <div class="card-info">
                            <h3>${serie.titulo}</h3>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    html += `</section>`;

    mainContent.innerHTML = html;
}