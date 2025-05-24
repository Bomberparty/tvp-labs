$(document).ready(function () {
    let books = [];
    let filteredBooks = [];

    $.getJSON("data/books.json", function (data) {
        books = data;
        filteredBooks = [...books];
        initializeApp();
    });

    function initializeApp() {
        $(".tab").click(function () {
            $(".tab").removeClass("active");
            $(this).addClass("active");
            renderContent($(this).data("tab"));
        });

        $("#apply-filters").click(applyFilters);

        renderContent("new");
    }

    function applyFilters() {
        const dateFilter = $("#filter-date").val();
        const holderFilter = $("#filter-holder").val().toLowerCase();
        const authorsFilter = $("#filter-authors")
            .val()
            .toLowerCase()
            .split(",")
            .map((a) => a.trim());

        filteredBooks = books.filter((book) => {
            // Фильтр по дате
            if (dateFilter && book.returnDate !== dateFilter) return false;

            // Фильтр по ФИО
            if (
                holderFilter &&
                !book.holder.toLowerCase().includes(holderFilter)
            )
                return false;

            // Фильтр по авторам
            if (authorsFilter.length > 0) {
                const bookAuthors = book.authors.map((a) => a.toLowerCase());
                return authorsFilter.every((a) => bookAuthors.includes(a));
            }

            return true;
        });

        renderContent($(".tab.active").data("tab"));
    }

    function renderContent(tab) {
        $(".content").empty();
        let booksToShow = [...filteredBooks];

        switch (tab) {
            case "new":
                booksToShow
                    .reverse()
                    .forEach((book) =>
                        $(".content").append(createBookElement(book)),
                    );
                break;
            case "old":
                booksToShow.forEach((book) =>
                    $(".content").append(createBookElement(book)),
                );
                break;
            case "authors":
                renderByAuthors(booksToShow);
                break;
            case "add":
                renderAddForm();
                break;
        }
    }
});

function initializeApp(books) {
    // Обработчики вкладок
    $(".tabs a span").click(function () {
        $(".tabs a span").removeClass("active");
        $(this).addClass("active");
        $(".content").empty();

        const tabIndex = $(this).parent().index();
        switch (tabIndex) {
            case 0: // Новые
                renderNewBooks(books);
                break;
            case 1: // Старые
                renderOldBooks(books);
                break;
            case 2: // Авторы
                renderByAuthors(books);
                break;
            case 3: // Добавить
                renderAddBookForm();
                break;
        }
    });

    // Запуск первой вкладки
    $(".tabs a:first-child span").trigger("click");
}

// Отображение новых книг (обратный порядок)
function renderNewBooks(books) {
    const reversedBooks = [...books].reverse();
    reversedBooks.forEach((book) => {
        $(".content").append(createBookElement(book));
    });
}

// Отображение старых книг (прямой порядок)
function renderOldBooks(books) {
    books.forEach((book) => {
        $(".content").append(createBookElement(book));
    });
}

// Группировка по авторам
function renderByAuthors(books) {
    const authorsMap = {};
    books.forEach((book) => {
        book.authors.forEach((author) => {
            if (!authorsMap[author]) authorsMap[author] = [];
            authorsMap[author].push(book);
        });
    });

    for (const author in authorsMap) {
        const $group = $("<div>").addClass("author-group");
        $group.append($("<h3>").text(author));
        authorsMap[author].forEach((book) => {
            $group.append(createBookElement(book));
        });
        $(".content").append($group);
    }
}

// Форма добавления книги
function renderAddBookForm() {
    const formHtml = `
        <div class="add-form">
            <input type="date" placeholder="Дата возврата" class="returnDate">
            <input type="text" placeholder="ФИО держателя" class="holder">
            <input type="text" placeholder="Название" class="title">
            <input type="text" placeholder="Издательство" class="publisher">
            <input type="number" placeholder="Год издания" class="year">
            <input type="text" placeholder="Авторы (через запятую)" class="authors">
            <button class="add-btn">Добавить</button>
        </div>
    `;
    $(".content").html(formHtml);

    $(".add-btn").click(function () {
        const newBook = {
            returnDate: $(".returnDate").val(),
            holder: $(".holder").val(),
            title: $(".title").val(),
            publisher: $(".publisher").val(),
            year: parseInt($(".year").val()),
            authors: $(".authors")
                .val()
                .split(",")
                .map((a) => a.trim()),
        };

        books.push(newBook);
        alert("Книга добавлена!");
    });
}

// Создание элемента книги
function createBookElement(book) {
    return $(`
        <div class="book-item">
            <h3>${book.title}</h3>
            <p>Держатель: ${book.holder}</p>
            <p>Авторы: ${book.authors.join(", ")}</p>
            <p>Издательство: ${book.publisher} (${book.year})</p>
            <p>Дата возврата: ${book.returnDate}</p>
        </div>
    `);
}
