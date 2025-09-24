async function loadPost() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");

  try {
    const res = await fetch(`/api/posts/${id}`);
    if (!res.ok) throw new Error("Failed to fetch post");

    const post = await res.json();

    document.getElementById("postContainer").innerHTML = `
      <h1>${post.title}</h1>
      <p>${post.content}</p>
      <p><small>✍️ by <b>${post.author?.username || "Unknown"}</b></small></p>
    `;

    // ✅ if logged-in user is the author → show delete button
    const token = localStorage.getItem("token");
    if (token) {
      const payload = JSON.parse(atob(token.split(".")[1])); // decode JWT
      if (payload.id === post.author?._id) {
        document.getElementById("postActions").innerHTML = `
          <button id="deleteBtn">🗑️ Delete Post</button>
        `;
        document.getElementById("deleteBtn").addEventListener("click", () => deletePost(id));
      }
    }

    loadComments(id);

  } catch (err) {
    document.getElementById("postContainer").innerHTML = `
      <p style="color:red;">${err.message}</p>
    `;
  }
}

// 🗑️ Delete Post
async function deletePost() {
  const params = new URLSearchParams(window.location.search);
  const postId = params.get("id");

  const token = localStorage.getItem("token");
  if (!token) {
    alert("You must be logged in to delete.");
    return;
  }

  if (!confirm("Are you sure you want to delete this post?")) return;

  try {
    const res = await fetch(`/api/posts/${postId}`, {
      method: "DELETE",
      headers: {
        "Authorization": `Bearer ${token}`
      }
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || "Failed to delete");
    }

    alert("Post deleted successfully!");
    window.location.href = "index.html"; // ✅ redirect to homepage
  } catch (err) {
    alert(err.message);
  }
}

async function loadComments(postId) {
  try {
    // ✅ query param → ?postId=
    const res = await fetch(`/api/comments?postId=${postId}`);
    if (!res.ok) throw new Error("Failed to fetch comments");

    const comments = await res.json();

    const list = document.getElementById("commentsList");
    list.innerHTML = comments.length
      ? comments.map(c => `
          <p><b>${c.author?.username || "Anon"}:</b> ${c.content}</p>
        `).join("")
      : "<p>No comments yet.</p>";
  } catch (err) {
    document.getElementById("commentsList").innerHTML =
      `<p style="color:red;">${err.message}</p>`;
  }
}

async function addComment() {
  const params = new URLSearchParams(window.location.search);
  const postId = params.get("id");
  const content = document.getElementById("commentText").value.trim();

  const token = localStorage.getItem("token");
  if (!token) {
    alert("You must be logged in to comment.");
    return;
  }

  if (!content) {
    alert("Comment cannot be empty!");
    return;
  }

  try{
   const res = await fetch(`/api/comments`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${token}`
  },
  body: JSON.stringify({ postId, content })  // ✅ postId in body
});


    if (!res.ok) {
      const errData = await res.json();
      throw new Error(errData.message || "Failed to post comment");
    }

    document.getElementById("commentText").value = "";
    loadComments(postId); // reload after posting

  } catch (err) {
    alert(err.message);
  }
}

loadPost();
