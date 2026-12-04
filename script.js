// InfluzWorld - Interactive Script

function showMessage() {
    const messages = [
        "Welcome to InfluzWorld! 🎉",
        "Ready to build something amazing? 🚀",
        "Great teamwork starts here! 💪",
        "Let's create the future together! ✨"
    ];
    const randomMessage = messages[Math.floor(Math.random() * messages.length)];
    alert(randomMessage);
}

// Smooth scrolling for navigation links
document.querySelectorAll('nav a').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

console.log('InfluzWorld loaded successfully!');