let currentpage = 1;
let lastPage = 1;

// Infinite Scroll functionality
window.addEventListener("scroll", () => {
  // Check if the user reached the bottom of the page
  const endOfPage = window.innerHeight + window.pageYOffset >= document.body.scrollHeight;

  // Load more posts if there are more pages left
  if (endOfPage && currentpage < lastPage) {
    currentpage = currentpage + 1;
    GetPosts(false, currentpage);
  }
});

setupUI();
GetPosts();

// Fetch and display posts
function GetPosts(reload = true, page = 1) {
  toggleLoader(true);
  axios.get(`${baseUrl}/posts?limit=10&page=${page}`)
  .then((result) => {
    toggleLoader(false);

    // Update last page number for infinite scroll
    lastPage = result.data.meta.last_page;

    // Extract posts data
    const posts = result.data.data;
    let containerPosts = document.getElementById("posts");

    // Clear previous posts if reload is true
    if (reload) containerPosts.innerHTML = "";

    // Loop through each post
    for (let post of posts) {
      const author = post.author;

      // Get the current logged-in user
      let user = null;
      const storageUser = localStorage.getItem("user");
      if (storageUser != null) user = JSON.parse(storageUser);

      // Check if the post belongs to the logged-in user
      let isMyPost = user != null && post.author.id == user.id;

      // Add edit/delete buttons if the post is owned by the user
      let editBtnContent = "";
      if (isMyPost) {
        editBtnContent = `
          <button id="edit-post" class="btn btn-secondary ms-auto" onclick="editPostBtnClicked('${encodeURIComponent(JSON.stringify(post))}')">Edit</button>
          <button id="edit-post" class="btn btn-danger ms-2" onclick="deletePostBtnClicked('${encodeURIComponent(JSON.stringify(post))}')">Delete</button>
        `;
      }

      // Default user profile image
      let img_profile = "../image/defultuser.png";

      // Use author's profile image if available
      if (author.profile_image != {} && typeof author.profile_image === "string") {
        img_profile = author.profile_image;
      }

      // Post image (if available)
      let image = "";
      if (post.image != {} && typeof post.image === "string") {
        image = post.image;
      }

      // Post content card
      let content = `
        <div class="card my-3 shadowm">
          <div class="card-header d-flex align-items-center">
            <div onclick="userclicked(${author.id})" style="cursor: pointer;">
              <img class="rounded-circle border border-2 me-2" src="${img_profile}" alt="">
              <b>${author.username}</b>
            </div>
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

      // Add post card to the container
      containerPosts.innerHTML += content;

      // Display post tags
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
  }).catch((err) => {
    toggleLoader(false);
    console.log(err);
  });
}
