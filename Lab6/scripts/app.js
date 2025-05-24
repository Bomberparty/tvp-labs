// Основной модуль приложения
const LibraryApp = (() => {
    // Конфигурация
    const config = {
        dataUrl: "data/books.json",
        tabs: ["new", "old", "filter", "add"],
    };

    // Состояние приложения
    let state = {
        books: [],
        filteredBooks: [],
    };

    // Инициализация приложения
    const init = () => {
        loadData().then(() => {
            setupEventListeners();
            renderTab("new");
        });
    };

    // Загрузка данных
    const loadData = () => {
        return $.getJSON(config.dataUrl)
            .done((data) => (state.books = data))
            .fail(() => console.error("Ошибка загрузки данных"));
    };

    // Настройка обработчиков событий
    const setupEventListeners = () => {
        $(document).on("click", ".tab", function () {
            const tab = $(this).data("tab");
            $(".tab").removeClass("active");
            $(this).addClass("active");
            renderTab(tab);
        });

        $(document).on("click", "#apply-filters", applyFilters);
        $(document).on("click", "#add-book", addBookHandler);
    };

    // Рендер активной вкладки
    const renderTab = (tabId) => {
        $(".content").empty();

        switch (tabId) {
            case "new":
                renderBooks([...state.books].reverse());
                break;
            case "old":
                renderBooks(state.books);
                break;
            case "filter":
                renderFilterTab();
                break;
            case "add":
                renderAddForm();
                break;
        }
    };

    // Общий рендер книг
    const renderBooks = (books) => {
        const $container = $('<div class="books-container">');
        books.forEach((book) => $container.append(createBookCard(book)));
        $(".content").append($container);
    };

    // Создание карточки книги
    const createBookCard = (book) => {
        return $(`
            <div class="book-item">
                <h3 class="book-title">${book.title}</h3>
                <div class="book-meta">
                    <p>Держатель: <span>${book.holder}</span></p>
                    <p>Авторы: <span>${book.authors.join(", ")}</span></p>
                    <p>Дата возврата: <span>${book.returnDate}</span></p>
                    <p>Издательство: <span>${book.publisher} (${
            book.year
        })</span></p>
                </div>
            </div>
        `);
    };

    // Рендер вкладки фильтров
    const renderFilterTab = () => {
        const filterHTML = `
            <div class="filter-panel">
                <div class="filter-group">
                    <input type="date" id="filter-date" class="filter-input" 
                           placeholder="Дата возврата">
                    <input type="text" id="filter-holder" class="filter-input" 
                           placeholder="ФИО держателя">
                    <input type="text" id="filter-authors" class="filter-input" 
                           placeholder="Авторы (через запятую)">
                </div>
                <button id="apply-filters" class="primary-button">Применить фильтры</button>
                <div id="filter-results" class="books-container"></div>
            </div>
        `;

        $(".content").html(filterHTML);
        renderBooks(state.books); // Показ всех книг по умолчанию
    };

    // Применение фильтров
    const applyFilters = () => {
        const filters = {
            date: $("#filter-date").val(),
            holder: $("#filter-holder").val().trim().toLowerCase(),
            authors: $("#filter-authors")
                .val()
                .split(",")
                .map((a) => a.trim().toLowerCase()),
        };

        state.filteredBooks = state.books.filter((book) => {
            const matchesDate =
                !filters.date || book.returnDate === filters.date;
            const matchesHolder =
                !filters.holder ||
                book.holder.toLowerCase().includes(filters.holder);
            const matchesAuthors =
                filters.authors[0] === "" ||
                filters.authors.some((a) =>
                    book.authors.some((b) => b.toLowerCase().includes(a)),
                );

            return matchesDate && matchesHolder && matchesAuthors;
        });

        $("#filter-results").empty();
        state.filteredBooks.forEach((book) =>
            $("#filter-results").append(createBookCard(book)),
        );
    };

    // Рендер формы добавления
    const renderAddForm = () => {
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

    // Обработчик добавления книги
    const addBookHandler = () => {
        const newBook = {
            returnDate: $("#new-return-date").val(),
            holder: $("#new-holder").val(),
            title: $("#new-title").val(),
            publisher: $("#new-publisher").val(),
            year: $("#new-year").val(),
            authors: $("#new-authors")
                .val()
                .split(",")
                .map((a) => a.trim()),
        };

        if (validateBook(newBook)) {
            state.books.push(newBook);
            renderTab("new");
            showNotification("Книга успешно добавлена!");
        }
    };

    // Валидация данных книги
    const validateBook = (book) => {
        return (
            book.returnDate &&
            book.holder.length > 0 &&
            book.title.length > 0 &&
            book.authors.length > 0
        );
    };

    // Вспомогательные функции
    const showNotification = (message) => {
        const $note = $(`<div class="notification">${message}</div>`);
        $("body").append($note);
        setTimeout(() => $note.remove(), 3000);
    };

    // Публичные методы
    return {
        init: init,
    };
})();

// Инициализация приложения после загрузки документа
$(document).ready(() => LibraryApp.init());
