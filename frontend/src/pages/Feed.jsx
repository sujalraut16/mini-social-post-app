import { useEffect, useState } from "react";
import { Alert, AppBar, Avatar, Button, CircularProgress, Container, Stack, Toolbar, Typography } from "@mui/material";
import api, { errorText } from "../api.js";
import CreatePost from "../components/CreatePost.jsx";
import PostCard from "../components/PostCard.jsx";

export default function Feed({ user, onLogout }) {
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get(`/posts?page=${page}`)
      .then(({ data }) => {
        // Skip posts we already have (new posts can shift the pages)
        setPosts((old) => [...old, ...data.filter((p) => !old.some((o) => o._id === p._id))]);
        setHasMore(data.length === 10);
        setError("");
      })
      .catch((e) => setError(errorText(e)))
      .finally(() => setLoading(false));
  }, [page]);

  const replace = (updated) => setPosts((old) => old.map((p) => (p._id === updated._id ? updated : p)));
  const remove = (id) => setPosts((old) => old.filter((p) => p._id !== id));

  return (
    <>
      <AppBar position="sticky" color="inherit" elevation={1}>
        <Toolbar sx={{ gap: 1 }}>
          <Typography variant="h5" sx={{ flexGrow: 1, fontWeight: 800 }}>Social</Typography>
          <Avatar sx={{ bgcolor: "primary.main" }}>{user.username[0].toUpperCase()}</Avatar>
          <Button onClick={onLogout}>Log out</Button>
        </Toolbar>
      </AppBar>
      <Container maxWidth="sm" sx={{ py: 2 }}>
        <Stack spacing={2}>
          <CreatePost onCreated={(post) => setPosts((old) => [post, ...old])} />
          {error && <Alert severity="error">{error}</Alert>}
          {posts.map((p) => <PostCard key={p._id} post={p} user={user} onChange={replace} onDelete={remove} />)}
          {loading && <CircularProgress sx={{ alignSelf: "center" }} />}
          {!loading && !error && !posts.length && (
            <Typography align="center" color="text.secondary">No posts yet. Write the first one.</Typography>
          )}
          {hasMore && <Button variant="outlined" onClick={() => setPage(page + 1)}>Load more</Button>}
        </Stack>
      </Container>
    </>
  );
}
