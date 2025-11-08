// Get the "userid" parameter from the URL
const userid = urlParams.get("userid");

// Get the user data stored in localStorage
const storageUser = localStorage.getItem("user");

let num_id;
let user;

// If the URL contains a user ID, use it
if (userid) {
  num_id = userid;
} 
// Otherwise, use the logged-in user's ID from localStorage
else if (storageUser) {
  user = JSON.parse(storageUser);
  num_id = user.id;
}

// Initialize UI and load user data
setupUI();
getUser();

// Function to get user information from the API
function getUser() {
  axios.get(`${baseUrl}/users/${num_id}`)
    .then((result) => {
      const user = result.data.data;

      // Default profile image path
      let profile = "../image/defaultuser.png";

      // Check if the user has a profile image
      if (user.profile_image && typeof user.profile_image === "string") {
        // If the image URL contains 'localhost', replace it with 'tarmeezacademy.com'
        if (user.profile_image.includes("localhost")) {
          profile = user.profile_image.replace(
            "http://localhost:3030",
            "https://tarmeezacademy.com"
          );
        } else {
          profile = user.profile_image;
        }
      }

      // Update user info in the DOM
      document.querySelector("#mian-info-image").src = profile;
      document.querySelector("#mian-info #email").innerHTML = user.email;
      document.querySelector("#mian-info #name").innerHTML = user.name;
      document.querySelector("#name-posts").innerHTML = user.name;
      document.querySelector("#mian-info #username").innerHTML = user.username;
      document.querySelector(".number-info #num-posts").innerHTML = user.posts_count;
      document.querySelector(".number-info #num-comments").innerHTML = user.comments_count;
    })
    .catch((err) => {
      console.log(err);
    });
}

// Get all posts of the current user
GetPosts();

function GetPosts() {
  toggleLoader(true);
  axios.get(`${baseUrl}/users/${num_id}/posts`)
    .then((result) => {
      toggleLoader(false);
      const posts = result.data.data;
      let containerPosts = document.getElementById("posts-profile");
      containerPosts.innerHTML = "";

      // Loop through each post
      for (let post of posts) {
        const author = post.author;

        // Determine if the current logged-in user owns this post
        let user = null;
        const storageUser = localStorage.getItem("user");
        if (storageUser != null) user = JSON.parse(storageUser);
        let isMyPost = user != null && post.author.id == user.id;

        // If the post belongs to the logged-in user, show edit/delete buttons
        let editBtnContent = "";
        if (isMyPost) {
          editBtnContent = `
            <button id="edit-post" class="btn btn-secondary ms-auto" onclick="editPostBtnClicked('${encodeURIComponent(JSON.stringify(post))}')">Edit</button>
            <button id="edit-post" class="btn btn-danger ms-2" onclick="deletePostBtnClicked('${encodeURIComponent(JSON.stringify(post))}')">Delete</button>
          `;
        }

        // Handle author profile image
        let img_profile = "../image/defultuser.png";
        if (author.profile_image && typeof author.profile_image === "string") {
          // Replace 'localhost' with 'tarmeezacademy.com' if needed
          if (author.profile_image.includes("localhost")) {
            img_profile = author.profile_image.replace(
              "http://localhost:3030",
              "https://tarmeezacademy.com"
            );
          } else {
            img_profile = author.profile_image;
          }
        }

        // Handle post image
        let image = "";
        if (post.image && typeof post.image === "string") {
          // Replace 'localhost' with 'tarmeezacademy.com' if needed
          if (post.image.includes("localhost")) {
            image = post.image.replace(
              "http://localhost:3030",
              "https://tarmeezacademy.com"
            );
          } else {
            image = post.image;
          }
        }

        // Build the HTML content for the post
        let content = `
          <div class="card my-3 shadowm">
            <div class="card-header d-flex align-items-center">
              <img class="rounded-circle border border-2 me-2" src="${img_profile}" alt="">
              <b>${author.username}</b>
              ${editBtnContent}
            </div>
            <div class="card-body" onclick="postClicked(${post.id})" style="cursor: pointer;">
              <div style="width: fit-content; margin: auto;">
                <img class="w-100" style="max-height: 600px; background-size: cover; mask-repeat: no-repeat;" src="${image || ""}" alt="">
                <h6 class="text-black-50 mt-1">${post.created_at}</h6>
                <h5>${post.title || ""}</h5>
                <p style="max-width: 450px;">
                  ${post.body || ""}
                </p>  
              </div>
              <hr class="w-100">
              <div id="coments-tags">
                <i class="fa-solid fa-comment"></i>
                <span>(${post.comments_count}) Comments</span>
                <span id="post-tags-${post.id}"></span>
              </div>
            </div>
          </div>
        `;
        containerPosts.innerHTML += content;

        // Add tags for each post
        const currentPostTagsId = `post-tags-${post.id}`;
        document.getElementById(currentPostTagsId).innerHTML = "";
        for (let tag of post.tags) {
          let tagsContent = `
            <button class="btn btn-sm rounded-5" style="background-color: gray; color: white;">
              ${tag.name}
            </button>
          `;
          document.getElementById(currentPostTagsId).innerHTML += tagsContent;
        }
      }
    })
    .catch((err) => {
      toggleLoader(false);
      console.log(err);
    });
}
