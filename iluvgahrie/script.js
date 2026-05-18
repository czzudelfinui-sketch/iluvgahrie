document.addEventListener('DOMContentLoaded', () => {
    const bgMusic = document.getElementById('bgMusic');
    const navPictures = document.getElementById('navPictures');
    const navVideos = document.getElementById('navVideos');
    const navNotes = document.getElementById('navNotes');
    const notesContainer = document.getElementById('notesContainer');
    const uploadLabel = document.getElementById('uploadLabel');
    const photoGrid = document.getElementById('photoGrid');
    const photoUpload = document.getElementById('photoUpload');
    const uploadForm = document.getElementById('uploadForm');
    const loadingText = document.getElementById('loading');
    const modal = document.getElementById("imageModal");
    const expandedImg = document.getElementById("expandedImg");
    const expandedVideo = document.getElementById("expandedVideo");
    const closeModal = document.getElementById("closeModal");
    const contextMenu = document.getElementById('customContextMenu');
    const deleteMomentBtn = document.getElementById('deleteMomentBtn');
    const deleteNoteBtn = document.getElementById('deleteNoteBtn');
    const enterBtn = document.getElementById('enterBtn');
    const homepageOverlay = document.getElementById('homepageOverlay');
    const timeTogether = document.getElementById('timeTogether');
    const notesGrid = document.getElementById('notesGrid');
    const saveNoteBtn = document.getElementById('saveNoteBtn');
    const newNoteText = document.getElementById('newNoteText');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');

    let currentFilter = 'pictures';
    let allMedia = [];
    let filteredMedia = [];
    let currentLightboxIndex = -1;
    let selectedMemoryFilename = null;
    let selectedNoteTimestamp = null;

    // Audio Recorder Variables
    const recordBtn = document.getElementById('recordBtn');
    const stopBtn = document.getElementById('stopBtn');
    const audioDisplay = document.getElementById('audioDisplay');
    let mediaRecorder = null;
    let audioChunks = [];
    let selectedAudioBlob = null;

    // Initialize audio recorder
    if (recordBtn) {
        recordBtn.addEventListener('click', async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                mediaRecorder = new MediaRecorder(stream);
                audioChunks = [];

                mediaRecorder.ondataavailable = (event) => {
                    audioChunks.push(event.data);
                };

                mediaRecorder.onstop = () => {
                    selectedAudioBlob = new Blob(audioChunks, { type: 'audio/webm' });
                    const audioUrl = URL.createObjectURL(selectedAudioBlob);
                    audioDisplay.innerHTML = `<audio controls style="width: 100%;"><source src="${audioUrl}" type="audio/webm"></audio>`;
                };

                mediaRecorder.start();
                recordBtn.style.display = 'none';
                stopBtn.style.display = 'block';
            } catch (error) {
                alert('Unable to access microphone. Please check permissions.');
                console.error(error);
            }
        });
    }

    if (stopBtn) {
        stopBtn.addEventListener('click', () => {
            if (mediaRecorder && mediaRecorder.state !== 'inactive') {
                mediaRecorder.stop();
                mediaRecorder.stream.getTracks().forEach(track => track.stop());
                stopBtn.style.display = 'none';
                recordBtn.style.display = 'block';
            }
        });
    }

    if (saveNoteBtn) {
        saveNoteBtn.addEventListener('click', async () => {
            const text = newNoteText ? newNoteText.value.trim() : '';
            const authorInput = document.getElementById('noteAuthor');
            const author = authorInput ? authorInput.value.trim() : '';
            const selectedColorInput = document.querySelector('input[name="noteColor"]:checked');
            const color = selectedColorInput ? selectedColorInput.value : 'pastel-pink';

            // Allow either text or audio
            if (!text && !selectedAudioBlob) {
                alert('Please write something or record audio!');
                return;
            }
            if (!author) {
                alert('Please enter your name.');
                return;
            }

            try {
                const formData = new FormData();
                formData.append('text', text);
                formData.append('author', author);
                formData.append('color', color);
                if (selectedAudioBlob) {
                    formData.append('audio', selectedAudioBlob, 'audio_note.webm');
                }

                const response = await fetch('save_note.php', {
                    method: 'POST',
                    body: formData
                });
                const result = await response.json();
                if (result.status === 'success') {
                    newNoteText.value = '';
                    if (authorInput) authorInput.value = '';
                    selectedAudioBlob = null;
                    if (audioDisplay) audioDisplay.innerHTML = '';
                    recordBtn.style.display = 'block';
                    stopBtn.style.display = 'none';
                    await loadNotes();
                } else {
                    alert(result.message || 'Error saving note.');
                }
            } catch (error) {
                console.error(error);
            }
        });
    }

    if (bgMusic) {
        bgMusic.volume = 0.7;
    }

    const isVideo = (filename) => {
        const ext = filename.split('.').pop().toLowerCase();
        return ['mp4', 'webm', 'ogg'].includes(ext);
    };

    const isAudio = (filename) => {
        const ext = filename.split('.').pop().toLowerCase();
        return ['mp3', 'm4a', 'wav'].includes(ext);
    };

    const setActiveNav = (activeBtn) => {
        [navPictures, navVideos, navNotes].forEach(btn => {
            if (btn) btn.classList.remove('active');
        });
        if (activeBtn) activeBtn.classList.add('active');
    };

    const showMediaView = () => {
        if (photoGrid) photoGrid.style.display = 'grid';
        if (notesContainer) notesContainer.style.display = 'none';
        const container = document.querySelector('.container');
        if (container) container.style.display = 'block';
    };

    const showNotesView = () => {
        if (photoGrid) photoGrid.style.display = 'none';
        if (notesContainer) notesContainer.style.display = 'block';
        const container = document.querySelector('.container');
        if (container) container.style.display = 'none';
        loadNotes();
    };

    if (navPictures) {
        navPictures.addEventListener('click', () => {
            currentFilter = 'pictures';
            setActiveNav(navPictures);
            showMediaView();
            renderMedia();
        });
    }

    if (navVideos) {
        navVideos.addEventListener('click', () => {
            currentFilter = 'videos';
            setActiveNav(navVideos);
            showMediaView();
            renderMedia();
        });
    }

    if (navNotes) {
        navNotes.addEventListener('click', () => {
            currentFilter = 'notes';
            setActiveNav(navNotes);
            showNotesView();
        });
    }

    const renderMedia = () => {
        if (!photoGrid) return;
        photoGrid.innerHTML = '';

        filteredMedia = allMedia.filter(filename => {
            if (currentFilter === 'pictures') return !isVideo(filename) && !isAudio(filename);
            return isVideo(filename) || isAudio(filename);
        });

        if (filteredMedia.length === 0) {
            photoGrid.innerHTML = '<h3 style="color: #ff6b81; width: 100%; text-align: center; grid-column: 1/-1;">No moments yet. Add some!</h3>';
            return;
        }

        filteredMedia.forEach((media, index) => {
            const frame = document.createElement('div');
            frame.className = 'photo-frame';
            frame.setAttribute('data-index', index);

            let mediaElement;
            if (isVideo(media)) {
                mediaElement = document.createElement('video');
                mediaElement.src = `uploads/${media}`;
                mediaElement.preload = "metadata";
                mediaElement.muted = true;
            } else if (isAudio(media)) {
                mediaElement = document.createElement('audio');
                mediaElement.src = `uploads/${media}`;
                mediaElement.controls = true;
                mediaElement.style.width = '100%';
                mediaElement.style.marginTop = '20px';
            } else {
                mediaElement = document.createElement('img');
                mediaElement.src = `uploads/${media}`;
                mediaElement.alt = "Our memory";
                mediaElement.loading = "lazy";
            }

            const caption = document.createElement('div');
            caption.className = 'photo-caption';
            caption.innerText = isAudio(media) ? "Voice Note" : "Moment";

            frame.appendChild(mediaElement);
            frame.appendChild(caption);
            photoGrid.appendChild(frame);
        });
    };

    const loadMedia = async () => {
        try {
            const response = await fetch('get_photos.php');
            const data = await response.json();
            if (data.status === 'success') {
                allMedia = data.photos;
                renderMedia();
            }
        } catch (error) {
            console.error('Error fetching media:', error);
        }
    };

    loadMedia();

    const updateLightboxMedia = () => {
        if (currentLightboxIndex < 0 || currentLightboxIndex >= filteredMedia.length) return;
        const media = filteredMedia[currentLightboxIndex];

        if (isVideo(media)) {
            if (expandedImg) expandedImg.style.display = "none";
            if (expandedVideo) {
                expandedVideo.src = `uploads/${media}`;
                expandedVideo.style.display = "block";
                expandedVideo.play().catch(err => console.log(err));
            }
        } else {
            if (expandedVideo) {
                expandedVideo.pause();
                expandedVideo.style.display = "none";
            }
            if (expandedImg) {
                expandedImg.src = `uploads/${media}`;
                expandedImg.style.display = "block";
            }
        }
    };

    if (photoGrid) {
        photoGrid.addEventListener('click', (e) => {
            const frame = e.target.closest('.photo-frame');
            if (!frame) return;

            const index = parseInt(frame.getAttribute('data-index'));
            const media = filteredMedia[index];

            if (isAudio(media)) return;

            currentLightboxIndex = index;
            if (modal) modal.style.display = "flex";
            updateLightboxMedia();
        });
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (filteredMedia.length <= 1) return;
            currentLightboxIndex = (currentLightboxIndex - 1 + filteredMedia.length) % filteredMedia.length;
            while (isAudio(filteredMedia[currentLightboxIndex])) {
                currentLightboxIndex = (currentLightboxIndex - 1 + filteredMedia.length) % filteredMedia.length;
            }
            updateLightboxMedia();
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (filteredMedia.length <= 1) return;
            currentLightboxIndex = (currentLightboxIndex + 1) % filteredMedia.length;
            while (isAudio(filteredMedia[currentLightboxIndex])) {
                currentLightboxIndex = (currentLightboxIndex + 1) % filteredMedia.length;
            }
            updateLightboxMedia();
        });
    }

    if (photoUpload) {
        photoUpload.addEventListener('change', async (e) => {
            if (!e.target.files.length || !uploadForm) return;
            const formData = new FormData(uploadForm);
            if (loadingText) loadingText.style.display = 'block';
            try {
                const response = await fetch('upload.php', {
                    method: 'POST',
                    body: formData
                });
                const result = await response.json();
                if (result.status === 'success') {
                    await loadMedia();
                } else {
                    alert(result.message || 'Failed to upload file.');
                }
            } catch (error) {
                console.error(error);
            } finally {
                if (loadingText) loadingText.style.display = 'none';
                photoUpload.value = '';
            }
        });
    }

    const positionContextMenu = (e, target) => {
        e.preventDefault();
        if (!contextMenu) return;
        contextMenu.style.display = 'block';
        const targetRect = target.getBoundingClientRect();
        const menuRect = contextMenu.getBoundingClientRect();
        contextMenu.style.left = `${targetRect.right + window.scrollX - menuRect.width - 10}px`;
        contextMenu.style.top = `${targetRect.top + window.scrollY + 10}px`;
    };

    if (photoGrid) {
        photoGrid.addEventListener('contextmenu', (e) => {
            const target = e.target.closest('.photo-frame');
            if (target) {
                const imgOrVideo = target.querySelector('img, video, audio');
                if (imgOrVideo) {
                    selectedMemoryFilename = (imgOrVideo.src).split('/').pop();
                    selectedNoteTimestamp = null;
                    if (deleteMomentBtn) deleteMomentBtn.style.display = 'block';
                    if (deleteNoteBtn) deleteNoteBtn.style.display = 'none';
                    positionContextMenu(e, target);
                }
            }
        });
    }

    if (notesGrid) {
        notesGrid.addEventListener('contextmenu', (e) => {
            const card = e.target.closest('.note-card');
            if (card) {
                selectedNoteTimestamp = card.getAttribute('data-timestamp');
                selectedMemoryFilename = null;
                if (deleteMomentBtn) deleteMomentBtn.style.display = 'none';
                if (deleteNoteBtn) deleteNoteBtn.style.display = 'block';
                positionContextMenu(e, card);
            }
        });
    }

    document.addEventListener('click', () => {
        if (contextMenu) contextMenu.style.display = 'none';
    });

    if (deleteMomentBtn) {
        deleteMomentBtn.addEventListener('click', async () => {
            if (!selectedMemoryFilename) return;
            if (!confirm('Are you sure you want to delete this memory?')) return;
            try {
                const response = await fetch('delete_photo.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                    body: 'filename=' + encodeURIComponent(selectedMemoryFilename)
                });
                const result = await response.json();
                if (result.status === 'success') await loadMedia();
            } catch (error) {
                console.error(error);
            }
        });
    }

    if (deleteNoteBtn) {
        deleteNoteBtn.addEventListener('click', async () => {
            if (!selectedNoteTimestamp) return;
            if (!confirm('Are you sure you want to delete this note?')) return;
            try {
                const response = await fetch('delete_note.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                    body: 'timestamp=' + encodeURIComponent(selectedNoteTimestamp)
                });
                const result = await response.json();
                if (result.status === 'success') await loadNotes();
            } catch (error) {
                console.error(error);
            }
        });
    }

    const hideModal = () => {
        if (modal) modal.style.display = "none";
        if (expandedVideo) {
            expandedVideo.pause();
            expandedVideo.src = "";
        }
        if (bgMusic) bgMusic.play().catch(err => console.log(err));
    };

    if (closeModal) closeModal.addEventListener('click', hideModal);
    window.addEventListener('click', (e) => {
        if (e.target === modal) hideModal();
    });

    if (expandedVideo && bgMusic) {
        expandedVideo.addEventListener('play', () => { bgMusic.pause(); });
        expandedVideo.addEventListener('pause', () => {
            if (modal && modal.style.display === "flex") bgMusic.play().catch(err => console.log(err));
        });
    }

    const createFloatingHearts = () => {
        const heartCount = 50;
        const container = document.createElement('div');
        container.style.position = 'fixed';
        container.style.top = '0';
        container.style.left = '0';
        container.style.width = '100vw';
        container.style.height = '100vh';
        container.style.pointerEvents = 'none';
        container.style.zIndex = '99999';
        document.body.appendChild(container);
        const emojis = ['❤️', '💖', '💕', '💗', '💓', '💝', '🌸', '💘', '🤍', '✨'];
        for (let i = 0; i < heartCount; i++) {
            const heart = document.createElement('div');
            heart.className = 'floating-heart';
            heart.innerHTML = emojis[Math.floor(Math.random() * emojis.length)];
            const left = Math.random() * 100;
            const size = Math.random() * 50 + 35;
            const delay = Math.random() * 0.9;
            const duration = Math.random() * 1.5 + 2.0;
            const sway = (Math.random() * 140) - 70;
            heart.style.setProperty('--left', `${left}vw`);
            heart.style.setProperty('--size', `${size}px`);
            heart.style.setProperty('--delay', `${delay}s`);
            heart.style.setProperty('--duration', `${duration}s`);
            heart.style.setProperty('--sway', `${sway}px`);
            container.appendChild(heart);
        }
        setTimeout(() => { container.remove(); }, 5000);
    };

    if (enterBtn && homepageOverlay) {
        enterBtn.addEventListener('click', () => {
            createFloatingHearts();
            homepageOverlay.classList.add('fade-out');
            if (bgMusic) bgMusic.play().catch(e => console.log(e));
        });
    }

    if (timeTogether) {
        const anniversaryDate = new Date('2026-04-22T00:00:00');
        const updateTimer = () => {
            const now = new Date();
            let diff = now - anniversaryDate;
            if (diff < 0) diff = 0;
            const seconds = Math.floor(diff / 1000) % 60;
            const minutes = Math.floor(diff / (1000 * 60)) % 60;
            const hours = Math.floor(diff / (1000 * 60 * 60)) % 24;
            const totalDays = Math.floor(diff / (1000 * 60 * 60 * 24));
            const months = Math.floor(totalDays / 30);
            const days = totalDays % 30;
            let parts = [];
            if (months > 0) parts.push(`${months} month${months !== 1 ? 's' : ''}`);
            if (days > 0) parts.push(`${days} day${days !== 1 ? 's' : ''}`);
            parts.push(`${hours}h ${minutes}m ${seconds}s`);
            timeTogether.textContent = parts.join(', ');
        };
        updateTimer();
        setInterval(updateTimer, 1000);
    }

    const loadNotes = async () => {
        if (!notesGrid) return;
        try {
            const response = await fetch('get_notes.php');
            const data = await response.json();
            if (data.status === 'success') {
                notesGrid.innerHTML = '';
                if (data.notes.length === 0) return;
                data.notes.forEach(note => {
                    const card = document.createElement('div');
                    const noteColorClass = note.color ? note.color : 'pastel-pink';
                    card.className = `note-card ${noteColorClass}`;
                    card.setAttribute('data-timestamp', note.timestamp);

                    const noteDate = new Date(note.timestamp * 1000);
                    const formattedDate = noteDate.toLocaleDateString('en-US', {
                        month: 'long', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
                    });

                    const textElement = document.createElement('p');
                    textElement.className = 'note-text';
                    const parser = new DOMParser();
                    textElement.textContent = parser.parseFromString(note.text, 'text/html').body.textContent;

                    const authorName = note.author || note.Author || note.name || "Sweetheart";
                    const authorElement = document.createElement('div');
                    authorElement.className = 'note-author';
                    authorElement.textContent = `— ${authorName}`;

                    const dateElement = document.createElement('div');
                    dateElement.className = 'note-date';
                    dateElement.textContent = formattedDate;

                    card.appendChild(textElement);
                    
                    // Add audio player if audio exists
                    if (note.audio) {
                        const audioContainer = document.createElement('div');
                        audioContainer.className = 'note-audio';
                        const audio = document.createElement('audio');
                        audio.controls = true;
                        audio.src = 'uploads/' + note.audio;
                        audioContainer.appendChild(audio);
                        card.appendChild(audioContainer);
                    }
                    
                    card.appendChild(authorElement);
                    card.appendChild(dateElement);
                    notesGrid.appendChild(card);
                });
            }
        } catch (error) {
            console.error(error);
        }
    };

    window.loadNotes = loadNotes;

    const sparkleEmojis = ['✨', '💕', '💖', '🌸', '💗'];
    document.addEventListener('click', (e) => {
        const tag = e.target.tagName.toLowerCase();
        if (['button', 'input', 'label', 'textarea', 'a', 'select', 'video', 'audio'].includes(tag)) return;
        if (e.target.closest('.modal') || (contextMenu && e.target.closest('.context-menu')) || (homepageOverlay && e.target.closest('.homepage-overlay'))) return;

        const sparkle = document.createElement('div');
        sparkle.className = 'click-sparkle';
        sparkle.textContent = sparkleEmojis[Math.floor(Math.random() * sparkleEmojis.length)];
        sparkle.style.left = `${e.clientX}px`;
        sparkle.style.top = `${e.clientY}px`;
        document.body.appendChild(sparkle);
        setTimeout(() => sparkle.remove(), 800);
    });
});