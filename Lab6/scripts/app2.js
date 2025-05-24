$(document).ready(() => {
    let books = []; // Основной массив книг

    // Загрузка данных
    $.getJSON("data/books.json")
        .done(data => {
            books = data;
            renderTab('new');
        })
        .fail(() => console.error("Ошибка загрузки данных"));

    // Обработчики вкладок
    $('.tab').click(function() {
        $('.tab').removeClass('active');
        $(this).addClass('active');
        const tab = $(this).data('tab');
        renderTab(tab);
    });

    // Рендер вкладок
    function renderTab(tab) {
        $('.content').empty();

        switch(tab) {
            case 'new':
                renderBooks(books.slice().reverse());
                break;
            case 'old':
                renderBooks(books);
                break;
            case 'filter':
                renderFilterTab();
                break;
            case 'add':
                renderAddForm();
                break;
        }
    }

    // Фильтрация книг
    function applyFilters() {
        const date = $('#filter-date').val();
        const holder = $('#filter-holder').val().trim().toLowerCase();
        const authors = $('#filter-authors').val().split(',').map(a => a.trim().toLowerCase());

        const filtered = books.filter(book => {
            const dateMatch = !date || book.returnDate === date;
            const holderMatch = !holder || book.holder.toLowerCase().includes(holder);
            const authorsMatch = authors.every(a => 
                book.authors.some(b => b.toLowerCase().includes(a))
            );

            return dateMatch && holderMatch && authorsMatch;
        });

        renderGroupedBooks(filtered);
    }

    // Группировка по авторам
    function groupByAuthors(filteredBooks) {
        const groups = {};
        filteredBooks.forEach(book => {
            book.authors.forEach(author => {
                if (!groups[author]) groups[author] = [];
                groups[author].push(book);
            });
        });
        return groups;
    }

    // Рендер группированных книг
    function renderGroupedBooks(filteredBooks) {
        const groups = groupByAuthors(filteredBooks);
        const $container = $('<div>');

        Object.entries(groups).forEach(([author, books]) => {
            const $block = $(`
                <div class="author-block">
                    <h3 class="author-name">${author}</h3>
                </div>
            `);

            books.forEach(book => {
                $block.append(createBookCard(book));
            });

            $container.append($block);
        });

        $('.content').html($container);
    }

    // Создание карточки книги
    function createBookCard(book) {
        return $(`
            <div class="book-item">
                <h3>${book.title}</h3>
                <p>Держатель: ${book.holder}</p>
                <p>Дата возврата: ${book.returnDate}</p>
            </div>
        `);
    }

    // Рендер вкладки фильтров
    function renderFilterTab() {
        const html = `
            <div class="filter-tab">
                <input type="date" id="filter-date">
                <input type="text" id="filter-holder" placeholder="ФИО держателя">
                <input type="text" id="filter-authors" placeholder="Авторы (через запятую)">
                <button id="apply">Применить</button>
            </div>
        `;
        $('.content').html(html);
        $('#apply').click(applyFilters);
    }

    // Форма добавления (оставлена без изменений)
    function renderAddForm() {
        const formHTML = `
            <div class="add-form">
                <h2>Добавление новой книги</h2>
                <input type="date" id="new-return-date" required>
                <input type="text" id="new-holder" placeholder="ФИО держателя" required>
                <input type="text" id="new-title" placeholder="Название книги" required>
                <input type="text" id="new-publisher" placeholder="Издательство">
                <input type="number" id="new-year" placeholder="Год издания">
                <input type="text" id="new-authors" placeholder="Авторы (через запятую)" required>
                <button id="add-book" class="primary-button">Добавить книгу</button>
            </div>
        `;
        $(".content").html(formHTML);
    };

    const renderBooks = (books) => {
        const $container = $('<div class="books-container">');
        books.forEach((book) => $container.append(createBookCard(book)));
        $(".content").append($container);
    };
});