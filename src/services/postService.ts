import api from '../api/axiosConfig';

// All endpoints route through the Spring Cloud Gateway.
// Gateway base: REACT_APP_API_URL (e.g. http://localhost:8080/api)
// PostManage Microservice is registered in Consul as "post-service"

export const postService = {
  // US 04 — view feed
  fetchPosts:   ()                => api.get('/posts/feed'),

  // US 08 — trending posts
  fetchTrending:()                => api.get('/posts/trending'),

  // US 03 — create post
  createPost:   (payload: any)    => api.post('/posts', payload),

  // US 07 — delete post (owner only)
  deletePost:   (id: string)      => api.delete(`/posts/${id}`),

  // US 04 — like / unlike  (unlike uses DELETE to match REST convention)
  likePost:     (id: string)      => api.put(`/posts/${id}/like`),
  unlikePost:   (id: string)      => api.delete(`/posts/${id}/like`),

  // Fetch a single post
  getPost:      (id: string)      => api.get(`/posts/${id}`),

  // Fetch posts by a specific user (used by ProfilePage)
  getUserPosts: (userId: string)  => api.get(`/posts/user/${userId}`),

  // US 04 — save / unsave
  savePost:   (id: string)               => api.post(`/posts/${id}/save`),
  unsavePost: (id: string)               => api.delete(`/posts/${id}/save`),

  // Comments
  getComments: (id: string)              => api.get(`/posts/${id}/comments`),
  addComment:  (id: string, text: string) => api.post(`/posts/${id}/comments`, { text }),
};
