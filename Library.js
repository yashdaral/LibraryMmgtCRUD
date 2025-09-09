// Library Management System - JavaScript Implementation
class LibraryAPI {
    constructor() {
        this.books = this.loadBooks();
        this.currentEditId = null;
        this.initializeEventListeners();
        this.renderBooks();
        this.updateStats();
    }

    // Load books from localStorage (simulating API storage)
    loadBooks() {
        try {
            const savedBooks = localStorage.getItem('libraryBooks');
            return savedBooks ? JSON.parse(savedBooks) : [];
        } catch (error) {
            console.error('Error loading books:', error);
            return [];
        }
    }

    // Save books to localStorage (simulating API storage)
    saveBooks() {
        try {
            localStorage.setItem('libraryBooks', JSON.stringify(this.books));
        } catch (error) {
            console.error('Error saving books:', error);
            this.showAlert('Error saving books. Please try again.', 'error');
        }
    }

    // Initialize all event listeners
    initializeEventListeners() {
        // Form submission
        document.getElementById('bookForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleFormSubmit();
        });

        // Cancel editing
        document.getElementById('cancelBtn').addEventListener('click', () => {
            this.cancelEdit();
        });

        // Search and filter
        document.getElementById('searchInput').addEventListener('input', () => {
            this.renderBooks();
        });

        document.getElementById('filterGenre').addEventListener('change', () => {
            this.renderBooks();
        });

        document.getElementById('filterStatus').addEventListener('change', () => {
            this.renderBooks();
        });
    }

    // Handle form submission (Create or Update)
    handleFormSubmit() {
        const formData = {
            title: document.getElementById('title').value.trim(),
            author: document.getElementById('author').value.trim(),
            isbn: document.getElementById('isbn').value.trim(),
            genre: document.getElementById('genre').value,
            publishedYear: document.getElementById('publishedYear').value,
            status: document.getElementById('status').value,
            description: document.getElementById('description').value.trim()
        };

        // Validation
        if (!formData.title || !formData.author) {
            this.showAlert('Please fill in all required fields (Title and Author)', 'error');
            return;
        }

        // Validate published year
        if (formData.publishedYear && (formData.publishedYear < 1000 || formData.publishedYear > new Date().getFullYear())) {
            this.showAlert('Please enter a valid published year', 'error');
            return;
        }

        const editingId = document.getElementById('editingId').value;

        if (editingId) {
            // Update existing book
            this.updateBook(parseInt(editingId), formData);
        } else {
            // Create new book
            this.createBook(formData);
        }
    }

    // Create a new book (CREATE operation)
    createBook(bookData) {
        // Check for duplicate ISBN if provided
        if (bookData.isbn && this.books.some(book => book.isbn === bookData.isbn)) {
            this.showAlert('A book with this ISBN already exists!', 'error');
            return;
        }

        const newBook = {
            id: Date.now(), // Simple ID generation
            ...bookData,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        this.books.push(newBook);
        this.saveBooks();
        this.renderBooks();
        this.updateStats();
        this.resetForm();
        this.showAlert('Book added successfully!', 'success');
    }

    // Read/Get books with filtering (READ operation)
    getBooks(filters = {}) {
        let filteredBooks = [...this.books];

        // Search filter
        if (filters.search) {
            const searchTerm = filters.search.toLowerCase();
            filteredBooks = filteredBooks.filter(book =>
                book.title.toLowerCase().includes(searchTerm) ||
                book.author.toLowerCase().includes(searchTerm) ||
                (book.genre && book.genre.toLowerCase().includes(searchTerm)) ||
                (book.isbn && book.isbn.toLowerCase().includes(searchTerm))
            );
        }

        // Genre filter
        if (filters.genre) {
            filteredBooks = filteredBooks.filter(book => book.genre === filters.genre);
        }

        // Status filter
        if (filters.status) {
            filteredBooks = filteredBooks.filter(book => book.status === filters.status);
        }

        return filteredBooks;
    }

    // Get a single book by ID
    getBookById(id) {
        return this.books.find(book => book.id === id);
    }

    // Update an existing book (UPDATE operation)
    updateBook(id, bookData) {
        const bookIndex = this.books.findIndex(book => book.id === id);
        if (bookIndex !== -1) {
            // Check for duplicate ISBN if provided (excluding current book)
            if (bookData.isbn && this.books.some(book => book.isbn === bookData.isbn && book.id !== id)) {
                this.showAlert('A book with this ISBN already exists!', 'error');
                return;
            }

            this.books[bookIndex] = {
                ...this.books[bookIndex],
                ...bookData,
                updatedAt: new Date().toISOString()
            };
            this.saveBooks();
            this.renderBooks();
            this.updateStats();
            this.resetForm();
            this.showAlert('Book updated successfully!', 'success');
        } else {
            this.showAlert('Book not found!', 'error');
        }
    }

    // Delete a book (DELETE operation)
    deleteBook(id) {
        const book = this.getBookById(id);
        if (!book) {
            this.showAlert('Book not found!', 'error');
            return;
        }

        if (confirm(`Are you sure you want to delete "${book.title}" by ${book.author}?`)) {
            const bookIndex = this.books.findIndex(book => book.id === id);
            this.books.splice(bookIndex, 1);
            this.saveBooks();
            this.renderBooks();
            this.updateStats();
            this.showAlert('Book deleted successfully!', 'success');
        }
    }

    // Edit a book (populate form with existing data)
    editBook(id) {
        const book = this.getBookById(id);
        if (book) {
            // Populate form fields
            document.getElementById('editingId').value = book.id;
            document.getElementById('title').value = book.title;
            document.getElementById('author').value = book.author;
            document.getElementById('isbn').value = book.isbn || '';
            document.getElementById('genre').value = book.genre || '';
            document.getElementById('publishedYear').value = book.publishedYear || '';
            document.getElementById('status').value = book.status || 'Available';
            document.getElementById('description').value = book.description || '';

            // Update form UI
            document.getElementById('formTitle').textContent = 'Edit Book';
            document.getElementById('submitBtn').textContent = 'Update Book';
            document.getElementById('submitBtn').className = 'btn btn-warning';
            document.getElementById('cancelBtn').style.display = 'inline-block';

            // Scroll to form
            document.getElementById('bookForm').scrollIntoView({ behavior: 'smooth' });
        } else {
            this.showAlert('Book not found!', 'error');
        }
    }

    // Cancel edit operation
    cancelEdit() {
        this.resetForm();
        this.showAlert('Edit cancelled', 'success');
    }

    // Reset form to initial state
    resetForm() {
        document.getElementById('bookForm').reset();
        document.getElementById('editingId').value = '';
        document.getElementById('formTitle').textContent = 'Add New Book';
        document.getElementById('submitBtn').textContent = 'Add Book';
        document.getElementById('submitBtn').className = 'btn btn-success';
        document.getElementById('cancelBtn').style.display = 'none';
    }

    // Render books in the UI
    renderBooks() {
        const container = document.getElementById('booksContainer');
        const filters = {
            search: document.getElementById('searchInput').value,
            genre: document.getElementById('filterGenre').value,
            status: document.getElementById('filterStatus').value
        };

        const books = this.getBooks(filters);

        if (books.length === 0) {
            container.innerHTML = `
                <div class="no-books">
                    ${filters.search || filters.genre || filters.status ? 
                        'No books match your search criteria. Try different filters.' : 
                        'No books in the library yet. Add your first book above! 📖'
                    }
                </div>
            `;
            return;
        }

        const booksHTML = books.map(book => `
            <div class="book-card">
                <div class="book-info">
                    <div class="book-title">${this.escapeHtml(book.title)}</div>
                    <div class="book-detail">
                        <span><strong>Author:</strong> ${this.escapeHtml(book.author)}</span>
                        <span class="status-badge status-${book.status?.toLowerCase()}">${book.status || 'Available'}</span>
                    </div>
                    ${book.isbn ? `<div class="book-detail"><strong>ISBN:</strong> ${this.escapeHtml(book.isbn)}</div>` : ''}
                    ${book.genre ? `<div class="book-detail"><strong>Genre:</strong> ${this.escapeHtml(book.genre)}</div>` : ''}
                    ${book.publishedYear ? `<div class="book-detail"><strong>Published:</strong> ${book.publishedYear}</div>` : ''}
                    ${book.description ? `<div class="book-detail" style="margin-top: 10px;"><strong>Description:</strong><br>${this.escapeHtml(book.description)}</div>` : ''}
                    <div class="book-detail" style="font-size: 0.8em; color: #95a5a6; margin-top: 10px;">
                        <span>Added: ${this.formatDate(book.createdAt)}</span>
                        ${book.updatedAt !== book.createdAt ? `<span>Updated: ${this.formatDate(book.updatedAt)}</span>` : ''}
                    </div>
                </div>
                <div class="book-actions">
                    <button class="btn btn-warning" onclick="library.editBook(${book.id})">
                        📝 Edit
                    </button>
                    <button class="btn btn-danger" onclick="library.deleteBook(${book.id})">
                        🗑️ Delete
                    </button>
                    <button class="btn ${book.status === 'Available' ? 'btn-warning' : 'btn-success'}" 
                            onclick="library.toggleBookStatus(${book.id})">
                        ${book.status === 'Available' ? '📤 Mark Borrowed' : '📥 Mark Available'}
                    </button>
                </div>
            </div>
        `).join('');

        container.innerHTML = `<div class="books-grid">${booksHTML}</div>`;
    }

    // Toggle book status (Available/Borrowed)
    toggleBookStatus(id) {
        const book = this.getBookById(id);
        if (book) {
            const newStatus = book.status === 'Available' ? 'Borrowed' : 'Available';
            book.status = newStatus;
            book.updatedAt = new Date().toISOString();
            this.saveBooks();
            this.renderBooks();
            this.updateStats();
            this.showAlert(`"${book.title}" status updated to ${newStatus}!`, 'success');
        } else {
            this.showAlert('Book not found!', 'error');
        }
    }

    // Update statistics
    updateStats() {
        const total = this.books.length;
        const available = this.books.filter(book => book.status === 'Available').length;
        const borrowed = this.books.filter(book => book.status === 'Borrowed').length;

        // Animate counter updates
        this.animateCounter('totalBooks', total);
        this.animateCounter('availableBooks', available);
        this.animateCounter('borrowedBooks', borrowed);
    }

    // Animate counter with smooth transition
    animateCounter(elementId, targetValue) {
        const element = document.getElementById(elementId);
        const currentValue = parseInt(element.textContent) || 0;
        const increment = targetValue > currentValue ? 1 : -1;
        let current = currentValue;

        const updateCounter = () => {
            if (current === targetValue) return;
            current += increment;
            element.textContent = current;
            setTimeout(updateCounter, 50);
        };

        updateCounter();
    }

    // Show alert messages
    showAlert(message, type) {
        const container = document.getElementById('alertContainer');
        const alertClass = type === 'error' ? 'alert-error' : 'alert-success';
        const icon = type === 'error' ? '❌' : '✅';
        
        container.innerHTML = `
            <div class="alert ${alertClass}">
                ${icon} ${message}
            </div>
        `;

        // Auto-hide after 4 seconds
        setTimeout(() => {
            if (container.innerHTML.includes(message)) {
                container.innerHTML = '';
            }
        }, 4000);
    }

    // Utility function to escape HTML
    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Format date for display
    formatDate(dateString) {
        if (!dateString) return 'Unknown';
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
        } catch (error) {
            return 'Invalid Date';
        }
    }

    // Export books data as JSON
    exportBooks() {
        try {
            const dataStr = JSON.stringify(this.books, null, 2);
            const dataBlob = new Blob([dataStr], { type: 'application/json' });
            const url = URL.createObjectURL(dataBlob);
            
            const link = document.createElement('a');
            link.href = url;
            link.download = `library-books-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
            
            this.showAlert('Books exported successfully!', 'success');
        } catch (error) {
            console.error('Export error:', error);
            this.showAlert('Error exporting books', 'error');
        }
    }

    // Import books from JSON file
    importBooks(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const importedBooks = JSON.parse(e.target.result);
                if (!Array.isArray(importedBooks)) {
                    throw new Error('Invalid file format');
                }

                // Validate and clean imported books
                const validBooks = importedBooks.filter(book => 
                    book.title && book.author && typeof book.title === 'string' && typeof book.author === 'string'
                );

                if (validBooks.length === 0) {
                    this.showAlert('No valid books found in the file', 'error');
                    return;
                }

                // Add unique IDs and timestamps to imported books
                const processedBooks = validBooks.map(book => ({
                    ...book,
                    id: Date.now() + Math.random(), // Ensure unique IDs
                    status: book.status || 'Available',
                    createdAt: book.createdAt || new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                }));

                if (confirm(`Import ${processedBooks.length} books? This will add to your existing collection.`)) {
                    this.books.push(...processedBooks);
                    this.saveBooks();
                    this.renderBooks();
                    this.updateStats();
                    this.showAlert(`Successfully imported ${processedBooks.length} books!`, 'success');
                }
            } catch (error) {
                console.error('Import error:', error);
                this.showAlert('Error importing books. Please check the file format.', 'error');
            }
        };
        reader.readAsText(file);
    }

    // Clear all books (with confirmation)
    clearAllBooks() {
        if (this.books.length === 0) {
            this.showAlert('No books to clear', 'error');
            return;
        }

        if (confirm(`Are you sure you want to delete all ${this.books.length} books? This action cannot be undone.`)) {
            this.books = [];
            this.saveBooks();
            this.renderBooks();
            this.updateStats();
            this.showAlert('All books have been cleared', 'success');
        }
    }

    // Get library statistics
    getStatistics() {
        const stats = {
            total: this.books.length,
            available: this.books.filter(book => book.status === 'Available').length,
            borrowed: this.books.filter(book => book.status === 'Borrowed').length,
            genres: {},
            authors: {},
            yearRange: { min: null, max: null }
        };

        // Count books by genre and author
        this.books.forEach(book => {
            if (book.genre) {
                stats.genres[book.genre] = (stats.genres[book.genre] || 0) + 1;
            }
            if (book.author) {
                stats.authors[book.author] = (stats.authors[book.author] || 0) + 1;
            }
            if (book.publishedYear) {
                const year = parseInt(book.publishedYear);
                if (!stats.yearRange.min || year < stats.yearRange.min) {
                    stats.yearRange.min = year;
                }
                if (!stats.yearRange.max || year > stats.yearRange.max) {
                    stats.yearRange.max = year;
                }
            }
        });

        return stats;
    }

    // Search books with advanced options
    advancedSearch(query, options = {}) {
        const searchTerm = query.toLowerCase();
        return this.books.filter(book => {
            let matches = false;

            // Search in specified fields or all fields
            const fieldsToSearch = options.fields || ['title', 'author', 'description', 'genre', 'isbn'];
            
            fieldsToSearch.forEach(field => {
                if (book[field] && book[field].toLowerCase().includes(searchTerm)) {
                    matches = true;
                }
            });

            // Apply additional filters
            if (options.genre && book.genre !== options.genre) return false;
            if (options.status && book.status !== options.status) return false;
            if (options.yearFrom && (!book.publishedYear || parseInt(book.publishedYear) < options.yearFrom)) return false;
            if (options.yearTo && (!book.publishedYear || parseInt(book.publishedYear) > options.yearTo)) return false;

            return matches;
        });
    }
}

// Initialize the Library Management System
const library = new LibraryAPI();

// Add sample data if no books exist
if (library.books.length === 0) {
    const sampleBooks = [
        {
            id: 1,
            title: "The Great Gatsby",
            author: "F. Scott Fitzgerald",
            isbn: "978-0-7432-7356-5",
            genre: "Fiction",
            publishedYear: 1925,
            status: "Available",
            description: "A classic American novel set in the Jazz Age, exploring themes of wealth, love, and the American Dream.",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        },
        {
            id: 2,
            title: "To Kill a Mockingbird",
            author: "Harper Lee",
            isbn: "978-0-06-112008-4",
            genre: "Fiction",
            publishedYear: 1960,
            status: "Borrowed",
            description: "A profound novel about racial injustice and childhood innocence in the American South.",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        },
        {
            id: 3,
            title: "1984",
            author: "George Orwell",
            isbn: "978-0-452-28423-4",
            genre: "Science Fiction",
            publishedYear: 1949,
            status: "Available",
            description: "A dystopian novel about totalitarianism, surveillance, and the power of language.",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        },
        {
            id: 4,
            title: "Pride and Prejudice",
            author: "Jane Austen",
            isbn: "978-0-14-143951-8",
            genre: "Romance",
            publishedYear: 1813,
            status: "Available",
            description: "A romantic novel that critiques the British landed gentry at the end of the 18th century.",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        },
        {
            id: 5,
            title: "The Catcher in the Rye",
            author: "J.D. Salinger",
            isbn: "978-0-316-76948-0",
            genre: "Fiction",
            publishedYear: 1951,
            status: "Borrowed",
            description: "A controversial novel about teenage rebellion and alienation in post-war America.",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        }
    ];

    library.books = sampleBooks;
    library.saveBooks();
    library.renderBooks();
    library.updateStats();
}

// Additional utility functions for enhanced functionality

// Function to handle keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + N: Focus on title input (New book)
    if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
        e.preventDefault();
        document.getElementById('title').focus();
    }
    
    // Ctrl/Cmd + F: Focus on search input
    if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
        e.preventDefault();
        document.getElementById('searchInput').focus();
    }
    
    // Escape: Cancel edit if in edit mode
    if (e.key === 'Escape') {
        const cancelBtn = document.getElementById('cancelBtn');
        if (cancelBtn.style.display !== 'none') {
            library.cancelEdit();
        }
    }
});

// Function to handle drag and drop for file import
document.addEventListener('DOMContentLoaded', () => {
    const container = document.querySelector('.container');
    
    // Prevent default drag behaviors
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        container.addEventListener(eventName, preventDefaults, false);
        document.body.addEventListener(eventName, preventDefaults, false);
    });

    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    // Highlight drop area when item is dragged over it
    ['dragenter', 'dragover'].forEach(eventName => {
        container.addEventListener(eventName, highlight, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        container.addEventListener(eventName, unhighlight, false);
    });

    function highlight() {
        container.style.border = '2px dashed #3498db';
        container.style.backgroundColor = 'rgba(52, 152, 219, 0.1)';
    }

    function unhighlight() {
        container.style.border = 'none';
        container.style.backgroundColor = '';
    }

    // Handle dropped files
    container.addEventListener('drop', handleDrop, false);

    function handleDrop(e) {
        const dt = e.dataTransfer;
        const files = dt.files;

        if (files.length > 0) {
            const file = files[0];
            if (file.type === 'application/json' || file.name.endsWith('.json')) {
                library.importBooks(file);
            } else {
                library.showAlert('Please drop a JSON file to import books', 'error');
            }
        }
    }
});

// Auto-save functionality
let autoSaveInterval;
const startAutoSave = () => {
    autoSaveInterval = setInterval(() => {
        library.saveBooks();
    }, 30000); // Auto-save every 30 seconds
};

const stopAutoSave = () => {
    if (autoSaveInterval) {
        clearInterval(autoSaveInterval);
    }
};

// Start auto-save when page loads
startAutoSave();

// Stop auto-save when page is about to unload
window.addEventListener('beforeunload', stopAutoSave);

// Console API for developers
console.log(' Library Management System loaded successfully!');
console.log('Available methods:');
console.log('- library.exportBooks() - Export all books');
console.log('- library.clearAllBooks() - Clear all books');
console.log('- library.getStatistics() - Get library statistics');
console.log('- library.advancedSearch(query, options) - Advanced search');

// Make library available globally for console access
window.library = library;