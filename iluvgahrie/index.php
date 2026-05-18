<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CHA & GAHRIE</title>
    <link rel="stylesheet" href="style.css?v=<?php echo time(); ?>">
    <link
        href="https://fonts.googleapis.com/css2?family=Dancing+Script:wght@700&family=Poppins:wght@300;400;600&display=swap"
        rel="stylesheet">
</head>

<body>
    <!-- Homepage Welcome Overlay -->
    <div id="homepageOverlay" class="homepage-overlay">
        <div class="homepage-content">
            <h1 class="homepage-title">Our Love Album</h1>
            <p class="homepage-subtitle">A collection of our favorite moments together.</p>
            <button class="cute-btn enter-btn" id="enterBtn">Enter Our Album</button>
        </div>
    </div>

    <div class="app-layout">
        <aside class="sidebar">
            <div class="sidebar-header">
                <h2>Album</h2>
            </div>
            <nav class="sidebar-nav">
                <button class="nav-btn active" id="navPictures">Pictures</button>
                <button class="nav-btn" id="navVideos">Videos</button>
                <button class="nav-btn" id="navNotes">Notes</button>
            </nav>

            <div id="loveTimer" class="love-timer">
                <p class="timer-label">Loving each other for:</p>
                <p id="timeTogether" class="timer-value">Loading...</p>
            </div>

            <audio id="bgMusic" loop>
                <source src="lover_song.mp3" type="audio/mpeg">
            </audio>

            <div class="sidebar-footer">
                <p>cha and gahrie</p>
            </div>
        </aside>

        <main class="main-content">
            <div class="container">
                <header>
                    <h1>Our Moments</h1>
                    <p>A simple place for just the two of us.</p>
                </header>

                <div class="controls">
                    <!-- Upload Form -->
                    <form id="uploadForm" enctype="multipart/form-data">
                        <label for="photoUpload" class="cute-btn" id="uploadLabel">
                            Add a Memory
                        </label>
                        <input type="file" id="photoUpload" name="photo[]" accept="image/*,video/*" multiple
                            style="display: none;">
                    </form>
                </div>
            </div>

            <div class="photo-grid" id="photoGrid">
                <!-- Media will be injected here -->
            </div>

            <!-- Notes Section -->
            <div id="notesContainer" class="notes-container" style="display: none;">
                <div class="note-input-container">
                    <textarea id="newNoteText" placeholder="Write a sweet note..."></textarea>
                    <div class="note-input-row">
                        <input type="text" id="noteAuthor" placeholder="Your Name">
                        <div class="note-color-picker">
                            <label>
                                <input type="radio" name="noteColor" value="pastel-pink" checked>
                                <span class="color-dot pink"></span>
                            </label>
                            <label>
                                <input type="radio" name="noteColor" value="pastel-blue">
                                <span class="color-dot blue"></span>
                            </label>
                            <label>
                                <input type="radio" name="noteColor" value="pastel-yellow">
                                <span class="color-dot yellow"></span>
                            </label>
                            <label>
                                <input type="radio" name="noteColor" value="pastel-purple">
                                <span class="color-dot purple"></span>
                            </label>
                        </div>
                    </div>
                    <button id="saveNoteBtn" class="cute-btn">Save Note</button>
                    <div class="audio-input-section">
                        <div class="recorder-controls">
                            <button id="recordBtn" class="audio-upload-btn">🎤 Record Audio Note</button>
                            <button id="stopBtn" class="audio-upload-btn" style="display: none; background-color: #ff6b81;">⏹ Stop Recording</button>
                            <div id="audioDisplay" class="audio-display"></div>
                        </div>
                    </div>
                </div>

                <div id="notesGrid" class="photo-grid"></div>
            </div>

            <div id="loading" style="display: none; text-align: center; color: #333;">Uploading...</div>
        </main>
    </div>

    <!-- Modal for Expanded Media -->
    <div id="imageModal" class="modal">
        <span class="close-modal" id="closeModal">&times;</span>
        <img class="modal-content" id="expandedImg" style="display: none;">
        <video class="modal-content" id="expandedVideo" controls style="display: none;"></video>
        <button id="prevBtn" class="lightbox-arrow left-arrow">&#10094;</button>
        <button id="nextBtn" class="lightbox-arrow right-arrow">&#10095;</button>
    </div>

    <div id="customContextMenu" class="context-menu" style="display: none;">
        <button id="deleteMomentBtn" class="context-btn">Delete Memory</button>
        <button id="deleteNoteBtn" class="context-btn">Delete Note</button>
    </div>

    <script src="script.js"></script>
</body>

</html>