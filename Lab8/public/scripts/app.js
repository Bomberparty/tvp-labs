const API_URL="http://127.0.0.1:3000";

$(document).ready(() => {
    let books = [];

    // Fetch books from the server
    fetch(`${API_URL}/api/books`, {
        method: "GET",
        headers: { "Accept": "application/json" }
    })
        .then(response => {
            if (response.ok) return response.json();
            throw new Error("Ошибка загрузки данных");
        })
        .then(data => {
            books = data;
            renderTab("new");
        })
        .catch(error => console.error(error));

    // Tab click handler
    $(".tab").click(function () {
        $(".tab").removeClass("active");
        $(this).addClass("active");
        renderTab($(this).data("tab"));
    });

    function renderTab(tab) {
        $(".content").empty();
        switch (tab) {
            case "new":
                renderBooks(books.sort((a, b) => b.year - a.year));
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
                .map(a => a.trim().toLowerCase())
        };

        const filtered = books.filter(
            book =>
                (!filters.date || book.returnDate === filters.date) &&
                (!filters.holder || book.holder.toLowerCase().includes(filters.holder)) &&
                (filters.authors.length === 0 || filters.authors.every(a =>
                    book.authors.some(b => b.toLowerCase().includes(a)))
                )
        );

        $("#filter-results").empty();
        renderGroupedBooks(filtered);
    }

    function groupByAuthors(books) {
        const groups = {};
        books.forEach(book => {
            book.authors.forEach(author => {
                if (!groups[author]) groups[author] = [];
                if (!groups[author].some(b => b.title === book.title)) {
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

            books.forEach(book => {
                $block.find(".books-list").append(`
                    <div class="book-item">
                        <h4 class="book-title">${book.title}</h4>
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
                    <input id="filter-date" class="filter-input" type="date" placeholder="Дата возврата">
                    <input id="filter-holder" class="filter-input" placeholder="Держатель">
                    <input id="filter-authors" class="filter-input" placeholder="Авторы (через запятую)">
                </div>
                <button id="apply" class="primary-button">Применить фильтры</button>
                <div id="filter-results"></div>
            </div>
        `;
        $(".content").html(html);
        renderGroupedBooks(books);
        $("#apply").click(applyFilters);
    }

    function renderBooks(books) {
        const $container = $('<div></div>');
        books.forEach(book => $container.append(createBookCard(book)));
        $(".content").append($container);
    }

    function createBookCard(book) {
        const authorLabel = book.authors.length > 1 ? "Авторы" : "Автор";
        return $(`
            <div class="book-item">
                <h4 class="book-title">${book.title}</h4>
                <div class="book-meta">
                    <p>${authorLabel}: ${book.authors.join(", ")}</p>
                    <p>Держатель: ${book.holder}</p>
                    <p>Дата возврата: ${book.returnDate}</p>
                    ${book.publisher ? `<p>Издательство: ${book.publisher}</p>` : ""}
                    ${book.year ? `<p>Год издания: ${book.year}</p>` : ""}
                </div>
            </div>
        `);
    }

    function renderAddForm() {
        const formHTML = `
            <div class="add-form">
                <h2>Добавление новой книги</h2>
                <input id="new-title" placeholder="Название" required>
                <input id="new-holder" placeholder="Держатель" required>
                <input id="new-return-date" type="date" placeholder="Дата возврата" required>
                <input id="new-publisher" placeholder="Издательство">
                <input id="new-year" type="number" placeholder="Год издания">
                <input id="new-authors" placeholder="Авторы (через запятую)">
                <button id="add-book" class="primary-button">Добавить книгу</button>
            </div>
        `;
        $(".content").html(formHTML);
        $("#add-book").click(() => {
            const newBook = {
                title: $("#new-title").val(),
                holder: $("#new-holder").val(),
                returnDate: $("#new-return-date").val(),
                publisher: $("#new-publisher").val(),
                year: $("#new-year").val(),
                authors: $("#new-authors").val()
            };

            fetch(`${API_URL}/api/books`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                },
                body: JSON.stringify(newBook)
            })
                .then(response => {
                    if (response.ok) return response.json();
                    throw new Error("Ошибка добавления книги");
                })
                .then(book => {
                    books.push(book);
                    renderAddForm(); // Re-render form to clear inputs
                })
                .catch(error => console.error(error));
        });
    }
});