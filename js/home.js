// Get elements to display the user's name and image
const showUserName = document.getElementById("name-user");
const showImageUser = document.getElementById("image-user");

// Retrieve user info from localStorage (if available)
if (localStorage.getItem("name-user")) {
  showUserName.innerHTML = localStorage.getItem("name-user");
}
if (localStorage.getItem("src-image-user")) {
  showImageUser.src = localStorage.getItem("src-image-user");
}

// API base URL
const baseUrl = "https://tarmeezacademy.com/api/v1";

// Get URL parameters (e.g., ?postId=123)
const urlParams = new URLSearchParams(window.location.search);

// Extract the postId parameter from the URL
const id = urlParams.get("postId");

// Initialize the UI and fetch the post if postId exists
setupUI();
if (id) GetPost();

// Function to get a single post and display it
function GetPost() {
  toggleLoader(true); // Show loading spinner
  axios.get(`${baseUrl}/posts/${id}`)
    .then((result) => {
      toggleLoader(false); // Hide loading spinner

      // Extract post data, comments, and author info
      const post = result.data.data;
      const comments = post.comments;
      const author = post.author;

      let commentsContent = "";

      // Check if the logged-in user is the author of the post
      let user = null;
      const storageUser = localStorage.getItem("user");
      if (storageUser != null) user = JSON.parse(storageUser);
      let isMyPost = user != null && post.author.id == user.id;

      // Build comments section dynamically
      for (let comment of comments) {
        let profile = "../image/defultuser.png";
        if (comment.author.profile_image != {} && typeof comment.author.profile_image === "string") {
          profile = comment.author.profile_image;
        }
        commentsContent += `
          <div class="p-3" style="background-color: rgb(235, 235, 235);">
            <div class="d-flex align-items-center">
              <img class="rounded-circle border border-1 me-2" id="image-user-comment" src="${profile}" alt="">
              <b>${comment.author.username}</b>
            </div>
            <div class="ms-2 mt-1">${comment.body}</div>
          </div>
        `;
      }

      // Handle author's profile image
      let img_profile = "../image/defultuser.png";
      if (author.profile_image != {} && typeof author.profile_image === "string") {
        img_profile = author.profile_image;
      }

      // Handle post image
      let image = "";
      if (post.image != {} && typeof post.image === "string") {
        image = post.image;
      }

      // Display author name on the page
      document.getElementById("username-span").innerHTML = author.name;

      // Build the main post content
      const postContent = `
        <div class="card my-3 shadowm">
          <div class="card-header d-flex align-items-center">
            <img class="rounded-circle border border-2 me-2" src="${img_profile}" alt="">
            <b>${author.username}</b>
          </div>
          <div class="card-body">
            <div style="width: fit-content; margin: auto;">
              <img class="w-100" style="max-height: 600px; background-size: cover; mask-repeat: no-repeat;" src="${image}" alt="">
              <h6 class="text-black-50 mt-1">${post.created_at}</h6>
              <h5>${post.title || ""}</h5>
              <p style="max-width: 450px;">${post.body || ""}</p>  
            </div>
            <hr class="w-100">
            <div id="coments-tags">
              <i class="fa-solid fa-comment"></i>
              <span>(${post.comments_count}) Comments</span>
            </div>
          </div>
          <div id="comments">${commentsContent}</div>
          <div class="input-group mb-2" id="add-comment-div">
            <input type="text" id="comment-input" placeholder="Add your comment here.." class="form-control">
            <button type="button" class="btn btn-primary" onclick="createCommentClicked()">Send</button>
          </div>
          <p class="bg-danger text-light mt-1 rounded-1 w-50 text-center" id="message-error-comment"></p>
        </div>
      `;

      // Insert post content into the DOM
      document.getElementById("show-post").innerHTML = postContent;

      // If the logged-in user owns the post, show edit/delete buttons
      if (isMyPost) {
        document.querySelector(".card-header").innerHTML += `
          <div class="ms-auto">
            <button id="edit-post" class="btn btn-secondary" onclick="editPostBtnClicked('${encodeURIComponent(JSON.stringify(post))}')">Edit</button>
            <button id="edit-post" class="btn btn-danger" onclick="deletePostBtnClicked('${encodeURIComponent(JSON.stringify(post))}')">Delete</button>
          </div>
        `;
      }

      // Add event listener for pressing Enter to send comment
      let commentInput = document.getElementById("comment-input");
      commentInput.addEventListener("keydown", function(event) {
        if (event.key === "Enter" && commentInput != "") {
          event.preventDefault();
          createCommentClicked();
        }
      });

    })
    .catch((err) => {
      toggleLoader(false); // Hide loader if error occurs
      console.log(err);
    });
}

// Function to handle creating or editing a post
function CreateNewPostClicked() {
  // If post ID exists in URL, fetch post data
  if (id) GetPost();

  // Get input values
  let postId = document.getElementById("post-id-input").value;
  let isCreate = postId == null || postId == ""; // Check if it's a new post or an update

  const titlePost = document.getElementById("title-post-input").value.trim();
  const bodyPost = document.getElementById("body-post-input").value.trim();
  const imagePost = document.getElementById("image-post-input").files[0];
  const errorPost = document.getElementById("error-post");
  const token = localStorage.getItem("token");

  // Validate that at least one field has content
  if (!titlePost && !bodyPost && !imagePost) {
    errorPost.classList.add("p-2");
    errorPost.innerText = "You must write a title, body, or upload an image at least.";
    return;
  }

  // Create a new FormData object to send data including image
  let formData = new FormData();

  // Append only the fields that contain values
  if (titlePost) formData.append("title", titlePost);
  if (bodyPost) formData.append("body", bodyPost);
  if (imagePost) formData.append("image", imagePost);

  // Show loading state on the post button
  Loading("btn-post", "Loading...", true);

  // Define API URL based on create or edit mode
  let url = "";
  if (isCreate) {
    url = `${baseUrl}/posts`; // Create new post
  } else {
    url = `${baseUrl}/posts/${postId}`; // Update existing post
    formData.append("_method", "put"); // Laravel-style method override
  }

  // Send POST request to API
  axios.post(url, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
      "authorization": `Bearer ${token}`,
    },
  })
  .then((result) => {
    // Stop loading and restore button text
    Loading("btn-post", "Create", false);

    // Hide the create post modal
    document.activeElement.blur();
    bootstrap.Modal.getInstance(document.getElementById("create-post-modal")).hide();

    // Clear any error messages
    errorPost.classList.remove("p-2");
    errorPost.innerText = "";

    // Show success alert based on action type
    if (url == `${baseUrl}/posts/${postId}`) {
      ShowSuccessAlert("Post Edit");
    } else {
      ShowSuccessAlert("A new hub has been successfully created");
    }

    // Refresh posts list
    GetPosts();
  })
  .catch((err) => {
    // Handle API errors
    Loading("btn-post", "Create", false);
    errorPost.classList.add("p-2");
    errorPost.innerText =
      err.response?.data?.message ||
      "An unexpected error occurred. Please try again.";
    console.log(err);
  });
}

// Function to create a new comment under a post
function createCommentClicked() {
  let errComment = document.getElementById("message-error-comment");
  let commentBody = document.getElementById("comment-input").value;

  // Validate comment input before sending
  if (commentBody == "") {
    errComment.classList.add("p-2");
    errComment.innerHTML = "Please write a comment before sending 👀";
    return;
  } else {
    errComment.innerHTML = "";
    errComment.classList.remove("p-2");
  }

  // Prepare request body
  let params = {
    body: commentBody,
  };

  let token = localStorage.getItem("token");

  // Send POST request to create comment
  axios
    .post(`${baseUrl}/posts/${id}/comments`, params, {
      headers: {
        authorization: `Bearer ${token}`,
      },
    })
    .then((result) => {
      // Show success message and refresh post
      ShowSuccessAlert("Comment added");
      GetPost();
    })
    .catch((err) => {
      // Show error message
      errComment.classList.add("p-2");
      errComment.innerHTML = err.response.data.message;
      console.log(err);
    });
}

function LoginBtnClicked() {
  // Get input values
  const username = document.getElementById("login-username-input").value;
  const password = document.getElementById("login-password-input").value;

  // Get error elements
  const errorLogin = document.getElementById("error-login");
  const errorUsername = document.getElementById("login-error-username");
  const errorPassword = document.getElementById("login-error-password");

  // Reset login error messages
  errorLogin.classList.remove("p-2");
  errorLogin.innerHTML = "";

  // Validate username
  if (username === "") {
    errorUsername.classList.add("p-1");
    errorUsername.innerHTML = "Please enter your username";
  } else {
    errorUsername.classList.remove("p-1");
    errorUsername.innerHTML = "";
  }

  // Validate password
  if (password === "") {
    errorPassword.classList.add("p-1");
    errorPassword.innerHTML = "Please enter your password";
  } else {
    errorPassword.classList.remove("p-1");
    errorPassword.innerHTML = "";
  }

  // Stop if any field is empty
  if (username === "" || password === "") {
    return;
  }

  // Prepare login parameters
  const params = {
    "username": username,
    "password": password
  };

  // Show loading state on login button
  Loading("btn-login", "Loading...", true);

  // Send login request
  axios.post(`${baseUrl}/login`, params)
    .then((result) => {
      // Stop loading animation
      Loading("btn-login", "Login", false);

      // Save user data in local storage
      localStorage.setItem("token", result.data.token);
      localStorage.setItem("user", JSON.stringify(result.data.user));

      // Close login modal
      document.activeElement.blur();
      bootstrap.Modal.getInstance(document.getElementById("login-modal")).hide();

      // Display username
      showUserName.innerHTML = result.data.user.name;
      localStorage.setItem("name-user", result.data.user.name);

      // Check if profile image exists and is a valid string
      if (result.data.user.profile_image != {} && typeof result.data.user.profile_image === "string") {
        showImageUser.src = result.data.user.profile_image;
        localStorage.setItem("src-image-user", showImageUser.src);
      } else {
        showImageUser.src = "../image/defultuser.png";
        localStorage.setItem("src-image-user", showImageUser.src);
      }

      // Show success message and update UI
      ShowSuccessAlert("You have logged in successfully", "success");
      setupUI();
    })
    .catch((err) => {
      // Display login error message
      errorLogin.classList.add("p-2");
      errorLogin.innerHTML = "Username does not match password (login failed)";
      Loading("btn-login", "Login", false);
      console.log(err);
    });
}
// Trigger login when pressing Enter key in modal
document.getElementById("login-modal").addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    event.preventDefault();
    LoginBtnClicked();
  }
});

function RegisterBtnClicked() {
  // Get input values
  const name = document.getElementById("name-input").value;
  const username = document.getElementById("register-username-input").value;
  const password = document.getElementById("register-password-input").value;
  const imageInput = document.getElementById("register-image-input");

  // Get error elements
  const Message_Error = document.getElementById("message-error");
  Message_Error.innerHTML = "";
  const errorName = document.getElementById("register-error-name");
  const errorUsername = document.getElementById("register-error-username");
  const errorPassword = document.getElementById("register-error-password");
  const errorImage = document.getElementById("register-error-image");

  // Validate name
  if (name === "") {
    errorName.classList.add("p-1");
    errorName.innerHTML = "Please enter your name";
  } else {
    errorName.classList.remove("p-1");
    errorName.innerHTML = "";
  }

  // Validate username
  if (username === "") {
    errorUsername.classList.add("p-1");
    errorUsername.innerHTML = "Please enter your username";
  } else {
    errorUsername.classList.remove("p-1");
    errorUsername.innerHTML = "";
  }

  // Validate password
  if (password === "") {
    errorPassword.classList.add("p-1");
    errorPassword.innerHTML = "Please enter your password";
  } else {
    errorPassword.classList.remove("p-1");
    errorPassword.innerHTML = "";
  }

  // Validate image input
  if (imageInput.files.length === 0) {
    errorImage.classList.add("p-1");
    errorImage.innerHTML = "Please add a profile picture";
  } else {
    errorImage.classList.remove("p-1");
    errorImage.innerHTML = "";
  }

  // Stop if any field is empty
  if (name === "" || username === "" || password === "" || imageInput.files.length === 0) {
    return;
  }

  // Validate password length
  if (password.length < 6) {
    errorPassword.classList.add("p-1");
    errorPassword.innerHTML = "Password must be at least 6 characters long.";
    return;
  } else {
    errorPassword.classList.remove("p-1");
    errorPassword.innerHTML = "";
  }

  // Get the uploaded image file
  const imageProfile = imageInput.files[0];

  // Create FormData to send with Axios
  let formData = new FormData();
  formData.append("name", name);
  formData.append("username", username);
  formData.append("password", password);
  formData.append("image", imageProfile);

  // Show loading animation
  Loading("btn-register", "Loading...", true);

  // Send registration request
  axios.post(`${baseUrl}/register`, formData, {
    headers: {
      "Content-Type": "multipart/form-data"
    }
  })
  .then((result) => {
    // Stop loading animation
    Loading("btn-register", "Register", false);
    Message_Error.innerHTML = "";

    // Save user data to localStorage
    localStorage.setItem("token", result.data.token);
    localStorage.setItem("user", JSON.stringify(result.data.user));

    // Close register modal
    document.activeElement.blur();
    bootstrap.Modal.getInstance(document.getElementById("register-modal")).hide();

    // Show user info in UI
    showUserName.innerHTML = result.data.user.name;
    localStorage.setItem("name-user", result.data.user.name);

    showImageUser.src = result.data.user.profile_image;
    localStorage.setItem("src-image-user", showImageUser.src);

    // Display success alert and update UI
    ShowSuccessAlert("Your account has been created successfully", "success");
    setupUI();
  })
  .catch((err) => {
    // Display registration error message
    Message_Error.innerHTML = err.response.data.message;
    Loading("btn-register", "Register", false);
    console.log(err);
  });
}
// Allow form submission when pressing Enter key in modal
document.getElementById("register-modal").addEventListener("keydown", function(event) {
  if (event.key === "Enter") {
    event.preventDefault();
    RegisterBtnClicked();
  }
});

// Logout function - clears all user data and updates the UI
function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  localStorage.removeItem("name-user");
  localStorage.removeItem("src-image-user");

  // Show success alert
  ShowSuccessAlert("You have successfully logged out", "success");

  // Update UI for guest mode
  setupUI();

  // Clear login input fields
  document.getElementById("login-username-input").value = "";
  document.getElementById("login-password-input").value = "";
}

// Show a temporary success or error alert
function ShowSuccessAlert(customMessage = "", bgc = "success") {
  const alertPlaceholder = document.getElementById("success-alert");
  alertPlaceholder.innerHTML = `
    <div class="alert alert-${bgc} alert-dismissible fade show" role="alert">
      ${customMessage}
      <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    </div>
  `;
  // Auto-hide the alert after 3 seconds
  setTimeout(() => {
    alertPlaceholder.innerHTML = "";
  }, 3000);
}

// Adjust the UI based on whether the user is logged in or not
function setupUI() {
  const token = localStorage.getItem("token");
  const LoginDiv = document.getElementById("login-div");
  const LogoutDiv = document.getElementById("logout-div");
  const AddPost = document.getElementById("plus-post");
  const showNavProfile = document.getElementById("show-nav-profile");

  if (token == null) { 
    // Guest view (user not logged in)
    showNavProfile.style.setProperty("display", "none", "important");
    AddPost.style.setProperty("display", "none", "important");
    LogoutDiv.style.setProperty("display", "none", "important");
    LoginDiv.style.setProperty("display", "flex", "important");
  } else { 
    // Logged-in user view
    showNavProfile.style.setProperty("display", "block", "important");
    AddPost.style.setProperty("display", "block", "important");
    LogoutDiv.style.setProperty("display", "flex", "important");
    LoginDiv.style.setProperty("display", "none", "important");
  }
}

// Remove focus from any active element
function removeFocus() {
  document.activeElement.blur();
}

// Handle button loading state (disable and show text)
function Loading(buttonId, buttonText, isLoading) {
  const button = document.getElementById(buttonId);
  if (!button) return; // Safety check: if button doesn't exist

  if (isLoading) {
    // Set button to loading state
    button.textContent = buttonText;
    button.classList.add("disabled");
  } else {
    // Restore button to normal state
    button.textContent = buttonText;
    button.classList.remove("disabled");
  }
}

// Edit post button clicked - populate the modal with post data
function editPostBtnClicked(postObj) {
  let post = JSON.parse(decodeURIComponent(postObj));

  document.getElementById("post-id-input").value = post.id;
  document.getElementById("post-modal-title").innerHTML = "Edit Post";
  document.getElementById("btn-post").innerHTML = "Edit Post";
  document.getElementById("title-post-input").value = post.title ? post.title : "";
  document.getElementById("body-post-input").value = post.body;

  // Open modal for editing post
  let postModal = new bootstrap.Modal(document.getElementById("create-post-modal"), {});
  postModal.toggle();
}

// Add post button clicked - reset modal inputs for a new post
function addBtnClicked() {
  document.getElementById("btn-post").innerHTML = "Create";
  document.getElementById("post-id-input").value = "";
  document.getElementById("post-modal-title").innerHTML = "Create A New Post";
  document.getElementById("title-post-input").value = "";
  document.getElementById("body-post-input").value = "";
  document.getElementById("image-post-input").value = "";
}

// Delete post button clicked - open delete confirmation modal
function deletePostBtnClicked(postObj) {
  let post = JSON.parse(decodeURIComponent(postObj));

  document.getElementById("delete-post-id").value = post.id;

  // Show delete confirmation modal
  let postModal = new bootstrap.Modal(document.getElementById("delete-post-modal"), {});
  postModal.toggle();
}

// Confirm post deletion
function confirmPostDelete() {
  Loading("btn-post", "Loading...", true);

  let postId = document.getElementById("delete-post-id").value;
  let token = localStorage.getItem("token");

  axios.delete(`${baseUrl}/posts/${postId}`, {
    headers: { "authorization": `Bearer ${token}` }
  })
  .then(() => {
    Loading("btn-post", "Loading...", false);
    ShowSuccessAlert("Post deleted successfully");

    // Close the modal after deletion
    document.activeElement.blur();
    bootstrap.Modal.getInstance(document.getElementById("delete-post-modal")).hide();

    // If user is on post details page, redirect to home
    const currentUrl = window.location.href;
    if (currentUrl.includes("postDetails.html")) {
      window.location.href = "../index.html";
    } else {
      // Otherwise, refresh posts list
      GetPosts();
    }
  })
  .catch(err => {
    Loading("btn-post", "Loading...", false);
    const msg = err.response?.data?.message || "An unexpected error occurred";
    ShowSuccessAlert(msg, "danger");
  });
}

// Navigate to the post details page with the selected post ID
function postClicked(postId) {
  window.location = `postDetails.html?postId=${postId}`;
}

// Navigate to the user profile page with the selected user ID
function userclicked(userId) {
  window.location = `../profile.html?userid=${userId}`;
}

// Show or hide the page loader
function toggleLoader(show = true) {
  if (show) {
    // Display loader when loading content
    document.querySelector(".loder").style.visibility = "visible";
  } else {
    // Hide loader when content is ready
    document.querySelector(".loder").style.visibility = "hidden";
  }
}
