// wait for dom to load
document.addEventListener("DOMContentLoaded", () => {
    
    // select all links with the class 'author-link'
    let authorLinks = document.querySelectorAll(".author-link");
    
    // attach an event listener to each link for modal
    for (let link of authorLinks) {
        link.addEventListener("click", getAuthorInfo);
    }
});

async function getAuthorInfo(event) {
    // prevent the page from jumping to the top when clicking the '#' link
    event.preventDefault(); 
    
    // launch the Bootstrap modal immediately so the user knows something is happening
    var myModal = new bootstrap.Modal(document.getElementById('authorModal'));
    myModal.show();

    let authorId = this.id;
    let url = `/api/author/${authorId}`;
    
    try {
        // fetch data from local api
        let response = await fetch(url);
        let data = await response.json();
        
        // target div in the moodal
        let authorInfoDiv = document.querySelector("#authorInfo");
        
        if (data.length > 0) {
            let author = data[0];
            
            // format dates
            let dob = new Date(author.dob).toLocaleDateString();
            let dod = author.dod ? new Date(author.dod).toLocaleDateString() : "Present";
            
            // inject HTML
            authorInfoDiv.innerHTML = `
                <h3 class="text-info">${author.firstName} ${author.lastName}</h3>
                <img src="${author.portrait}" alt="${author.firstName} ${author.lastName}" class="img-fluid rounded mb-3 shadow" style="max-height: 250px;">
                <div class="text-start">
                    <p><strong>Profession:</strong> ${author.profession}</p>
                    <p><strong>Country:</strong> ${author.country}</p>
                    <p><strong>Lifespan:</strong> ${dob} to ${dod}</p>
                    <p><strong>Biography:</strong> ${author.biography}</p>
                </div>
            `;
        } else {
            authorInfoDiv.innerHTML = `<p class="text-danger">Could not find author information.</p>`;
        }
    } catch (error) {
        console.error("Error fetching author data:", error);
        document.querySelector("#authorInfo").innerHTML = `<p class="text-danger">An error occurred while fetching data.</p>`;
    }
}