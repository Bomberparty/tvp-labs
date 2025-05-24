$(document).ready(() => {
    let books = [];

    $.getJSON("data/books.json")
        .done((data) => {
            books = data;
            renderTab("new");
        })
        .fail(() => console.error("Ошибка загрузки данных"));

    $(".tab").click(function () {
        $(".tab").removeClass("active");
        $(this).addClass("active");
        renderTab($(this).data("tab"));
    });

    function renderTab(tab) {
        $(".content").empty();
        switch (tab) {
            case "new":
                renderBooks(books.sort((a, b) => a.year - b.year).reverse());
                break;
            case "old":
                renderBooks(books.sort((a, b) => a.year - b.year));
                break;
            case "filter":
                renderFilterTab();
                break;
            case "add":
                renderAddForm();
                break;
        }
    }

    function applyFilters() {
        const filters = {
            date: $("#filter-date").val(),
            holder: $("#filter-holder").val().trim().toLowerCase(),
            authors: $("#filter-authors")
                .val()
                .split(",")
                .map((a) => a.trim().toLowerCase()),
        };

        const filtered = books.filter(
            (book) =>
                (!filters.date || book.returnDate === filters.date) &&
                (!filters.holder ||
                    book.holder.toLowerCase().includes(filters.holder)) &&
                filters.authors.every((a) =>
                    book.authors.some((b) => b.toLowerCase().includes(a)),
                ),
        );

        $("#filter-results").empty();
        renderGroupedBooks(filtered);
    }

    function groupByAuthors(books) {
        const groups = {};
        books.forEach((book) => {
            book.authors.forEach((author) => {
                if (!groups[author]) groups[author] = [];
                if (!groups[author].some((b) => b.title === book.title)) {
                    groups[author].push(book);
                }
            });
        });
        return groups;
    }

    function renderGroupedBooks(filteredBooks) {
        const groups = groupByAuthors(filteredBooks);
        const $container = $("#filter-results");

        Object.entries(groups).forEach(([author, books]) => {
            const $block = $(`
                <div class="author-block">
                    <h3 class="author-name">${author}</h3>
                    <div class="books-list"></div>
                </div>
            `);

            books.forEach((book) => {
                $block.find(".books-list").append(`
                    <div class="book-item">
                        <h3 class="book-title">${book.title}</h3>
                        <div class="book-meta">
                            <p>Держатель: ${book.holder}</p>
                            <p>Дата возврата: ${book.returnDate}</p>
                        </div>
                    </div>
                `);
            });

            $container.append($block);
        });
    }

    function renderFilterTab() {
        const html = `
            <div class="filter-tab">
                <div class="filter-group">
                    <input type="date" id="filter-date" class="filter-input" placeholder="Дата возврата">
                    <input type="text" id="filter-holder" class="filter-input" placeholder="ФИО держателя">
                    <input type="text" id="filter-authors" class="filter-input" placeholder="Авторы (через запятую)">
                </div>
                <button id="apply" class="primary-button">Применить фильтры</button>
                <div id="filter-results" class="books-container"></div>
            </div>
        `;
        $(".content").html(html);
        renderGroupedBooks(books);
        $("#apply").click(applyFilters);
    }

    function renderBooks(books) {
        const $container = $('<div class="books-container">');
        books.forEach((book) => $container.append(createBookCard(book)));
        $(".content").append($container);
    }

    function createBookCard(book) {
        const authorLabel = book.authors.length > 1 ? "Авторы" : "Автор";

        return $(`
            <div class="book-item">
                <h3 class="book-title">${book.title}</h3>
                <div class="book-meta">
                    <p>${authorLabel}: ${book.authors.join(", ")}</p>
                    <p>Держатель: ${book.holder}</p>
                    <p>Дата возврата: ${book.returnDate}</p>
                    ${
                        book.publisher
                            ? `<p>Издательство: ${book.publisher}</p>`
                            : ""
                    }
                    ${book.year ? `<p>Год издания: ${book.year}</p>` : ""}
                </div>
            </div>
        `);
    }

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
        $("#add-book").click(() => {
            books.push({
                returnDate: $("#new-return-date").val(),
                holder: $("#new-holder").val(),
                title: $("#new-title").val(),
                publisher: $("#new-publisher").val(),
                year: $("#new-year").val(),
                authors: $("#new-authors").val().split(","),
            });
            $(".content").empty();
            $(".content").html(formHTML);
        });
    }
});
