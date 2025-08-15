document.addEventListener('DOMContentLoaded', async () => {
  const allGenresContainer = document.getElementById('allGenresContainer');
  const genresContentContainer = document.getElementById('genresContentContainer');
  const searchInput = document.getElementById('searchInput');
  const searchBtn = document.getElementById('searchBtn');

  // Función para obtener todos los géneros únicos
  async function getAllGenres() {
    try {
      const { data, error } = await supabase
        .from('contenido')
        .select('genero')
        .not('genero', 'is', null);

      if (error) throw error;

      // Extraer géneros únicos (pueden ser múltiples géneros separados por comas)
      const allGenres = data.flatMap(item => 
        item.genero.split(',').map(g => g.trim())
          .filter(g => g.length > 0)
          .map(g => g.charAt(0).toUpperCase() + g.slice(1).toLowerCase()
      ));

      const uniqueGenres = [...new Set(allGenres)].sort();

      return uniqueGenres;
    } catch (err) {
      console.error('Error al cargar géneros:', err);
      return [];
    }
  }

  // Función para cargar contenido por género
  async function loadContentByGenre(genre) {
    try {
      // Limpiar el contenedor
      genresContentContainer.innerHTML = '';

      // Obtener películas de este género
      const { data: movies, error: moviesError } = await supabase
        .from('contenido')
        .select('*')
        .eq('tipo', 'pelicula')
        .ilike('genero', `%${genre}%`);

      if (moviesError) throw moviesError;

      // Obtener series de este género
      const { data: series, error: seriesError } = await supabase
        .from('contenido')
        .select('*')
        .eq('tipo', 'serie')
        .ilike('genero', `%${genre}%`);

      if (seriesError) throw seriesError;

      // Crear sección para este género
      const genreSection = document.createElement('section');
      genreSection.className = 'genre-section';
      genreSection.innerHTML = `
        <h2 class="genre-title">${genre}</h2>
        
        ${movies.length > 0 ? `
          <h3>Películas</h3>
          <div class="content-grid movies-grid">
            ${movies.map(movie => `
              <div class="content-card" onclick="window.location.href='detail.html?id=${movie.id}'">
                <img src="${movie.poster_url}" alt="${movie.titulo}" />
                <div class="card-info">
                  <h3>${movie.titulo}</h3>
                </div>
              </div>
            `).join('')}
          </div>
        ` : ''}
        
        ${series.length > 0 ? `
          <h3>Series</h3>
          <div class="content-grid series-grid">
            ${series.map(serie => `
              <div class="content-card" onclick="window.location.href='detail.html?id=${serie.id}'">
                <img src="${serie.poster_url}" alt="${serie.titulo}" />
                <div class="card-info">
                  <h3>${serie.titulo}</h3>
                </div>
              </div>
            `).join('')}
          </div>
        ` : ''}
        
        ${movies.length === 0 && series.length === 0 ? `
          <p>No hay contenido disponible para este género.</p>
        ` : ''}
      `;

      genresContentContainer.appendChild(genreSection);
    } catch (err) {
      console.error(`Error al cargar contenido para el género ${genre}:`, err);
      genresContentContainer.innerHTML = `
        <p>Error al cargar contenido para este género.</p>
      `;
    }
  }

  // Mostrar todos los géneros como botones clickeables
  async function displayAllGenres() {
    const genres = await getAllGenres();
    
    if (genres.length === 0) {
      allGenresContainer.innerHTML = '<p>No se encontraron géneros.</p>';
      return;
    }

    allGenresContainer.innerHTML = genres.map(genre => `
      <button class="genre-btn" data-genre="${genre}">
        ${genre}
      </button>
    `).join('');

    // Agregar event listeners a los botones de género
    document.querySelectorAll('.genre-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const genre = btn.dataset.genre;
        loadContentByGenre(genre);
        
        // Desplazarse a la sección de contenido
        genresContentContainer.scrollIntoView({ behavior: 'smooth' });
      });
    });
  }

  // Función de búsqueda
  async function searchGenres(term) {
    const genres = await getAllGenres();
    const filteredGenres = genres.filter(genre => 
      genre.toLowerCase().includes(term.toLowerCase())
    );

    allGenresContainer.innerHTML = filteredGenres.map(genre => `
      <button class="genre-btn" data-genre="${genre}">
        ${genre}
      </button>
    `).join('');

    // Agregar event listeners a los botones de género filtrados
    document.querySelectorAll('.genre-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const genre = btn.dataset.genre;
        loadContentByGenre(genre);
        genresContentContainer.scrollIntoView({ behavior: 'smooth' });
      });
    });
  }

  // Event listeners para búsqueda
  searchBtn.addEventListener('click', () => {
    searchGenres(searchInput.value.trim());
  });

  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      searchGenres(searchInput.value.trim());
    }
  });

  // Cargar todos los géneros al inicio
  displayAllGenres();
});