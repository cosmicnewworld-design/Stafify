
const footerContainer = document.getElementById('footer-container');
if (!footerContainer) {
    console.error('Footer container with id "footer-container" not found!');
}

const footerHTML = `
    <footer style="background-color: #333; color: white; padding: 2rem 1rem; text-align: center; margin-top: 3rem;">
        <div class="footer-links" style="margin-bottom: 1rem;">
            <a href="/about.html" style="color: white; margin: 0 10px; text-decoration: none;">About Us</a> |
            <a href="/contact.html" style="color: white; margin: 0 10px; text-decoration: none;">Contact</a> |
            <a href="/terms.html" style="color: white; margin: 0 10px; text-decoration: none;">Terms & Conditions</a>
        </div>
        <div class="footer-credit" style="font-size: 0.9em;">
            <p>&copy; ${new Date().getFullYear()} Hunar Hub. All Rights Reserved.</p>
            <p style="margin-top: 0.5rem;">Designed & Developed by <strong>Saurabh Mishra</strong></p>
        </div>
    </footer>
`;

footerContainer.innerHTML = footerHTML;
