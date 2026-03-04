
document.addEventListener('DOMContentLoaded', () => {
    const talentForm = document.getElementById('talent-form');
    if (talentForm) {
        talentForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            // Use FormData to handle file uploads
            const formData = new FormData(talentForm);

            try {
                // When using FormData with fetch, do NOT set the 'Content-Type' header.
                // The browser will automatically set it to 'multipart/form-data' with the correct boundary.
                const response = await fetch('/register/talent', {
                    method: 'POST',
                    body: formData 
                });

                if (response.ok) {
                    // Redirect on successful registration
                    window.location.href = '/skill-hub.html';
                } else {
                    const errorText = await response.text();
                    console.error('Failed to register talent:', errorText);
                }
            } catch (error) {
                console.error('Error submitting form:', error);
            }
        });
    }

    const employerForm = document.getElementById('employer-form');
    if (employerForm) {
        employerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(employerForm);
            const employerData = Object.fromEntries(formData.entries());

            try {
                const response = await fetch('/register/employer', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(employerData)
                });

                if (response.ok) {
                    window.location.href = '/';
                } else {
                    console.error('Failed to register employer');
                }
            } catch (error) {
                console.error('Error:', error);
            }
        });
    }
});
