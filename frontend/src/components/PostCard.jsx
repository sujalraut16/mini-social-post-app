import { useState } from "react";
import { Alert, Avatar, Box, Button, Card, CardContent, CardHeader, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, IconButton, Stack, TextField, Typography } from "@mui/material";
import Favorite from "@mui/icons-material/Favorite";
import FavoriteBorder from "@mui/icons-material/FavoriteBorder";
import ChatBubbleOutlined from "@mui/icons-material/ChatBubbleOutlined";
import DeleteOutlined from "@mui/icons-material/DeleteOutlined";
import api, { errorText } from "../api.js";

const when = (date) => new Date(date).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });

export default function PostCard({ post, user, onChange, onDelete }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const liked = post.likes.some((l) => l.userId === user.id);
  const mine = post.userId === user.id;

  const toggleLike = async () => {
    // Update the screen first, then save. Undo if saving fails.
    const likes = liked
      ? post.likes.filter((l) => l.userId !== user.id)
      : [...post.likes, { userId: user.id, username: user.username }];
    onChange({ ...post, likes });
    setBusy(true);
    try {
      const url = `/posts/${post._id}/like`;
      const { data } = liked ? await api.delete(url) : await api.post(url);
      onChange(data);
      setError("");
    } catch (e) {
      onChange(post);
      setError(errorText(e));
    }
    setBusy(false);
  };

  const comment = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setBusy(true);
    try {
      const { data } = await api.post(`/posts/${post._id}/comments`, { text });
      onChange(data);
      setText("");
      setError("");
    } catch (err) {
      setError(errorText(err));
    }
    setBusy(false);
  };

  const remove = async () => {
    setBusy(true);
    try {
      await api.delete(`/posts/${post._id}`);
      setConfirm(false);
      onDelete(post._id);
    } catch (err) {
      setError(errorText(err));
      setConfirm(false);
      setBusy(false);
    }
  };

  return (
    <Card>
      <CardHeader avatar={<Avatar>{post.username[0].toUpperCase()}</Avatar>}
        title={<b>{post.username}</b>} subheader={when(post.createdAt)}
        action={mine && (
          <IconButton aria-label="Delete post" color="inherit" disabled={busy} onClick={() => setConfirm(true)}>
            <DeleteOutlined />
          </IconButton>
        )} />
      <CardContent sx={{ pt: 0 }}>
        {post.text && <Typography sx={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{post.text}</Typography>}
        {post.imageUrl && <Box component="img" src={post.imageUrl} alt="" sx={{ width: "100%", mt: 1, borderRadius: 2 }} />}
        <Stack direction="row" spacing={2} sx={{ mt: 1 }}>
          <Button onClick={toggleLike} disabled={busy} aria-label="Like" color={liked ? "error" : "inherit"}
            startIcon={liked ? <Favorite /> : <FavoriteBorder />}>{post.likes.length}</Button>
          <Button onClick={() => setOpen(!open)} aria-label="Comments" color="inherit"
            startIcon={<ChatBubbleOutlined />}>{post.comments.length}</Button>
        </Stack>
        {post.likes.length > 0 && (
          <Typography variant="caption" color="text.secondary">
            Liked by {post.likes.map((l) => l.username).join(", ")}
          </Typography>
        )}
        {error && <Alert severity="error">{error}</Alert>}
        {open && (
          <Stack spacing={1} sx={{ mt: 1 }}>
            {post.comments.map((c) => (
              <Box key={c._id} sx={{ bgcolor: "background.default", p: 1.5, borderRadius: 2 }}>
                <Typography variant="body2"><b>{c.username}</b> {c.text}</Typography>
                <Typography variant="caption" color="text.secondary">{when(c.createdAt)}</Typography>
              </Box>
            ))}
            <Stack component="form" direction="row" spacing={1} onSubmit={comment}>
              <TextField size="small" fullWidth placeholder="Write a comment" value={text}
                onChange={(e) => setText(e.target.value)} />
              <Button type="submit" variant="contained" disabled={busy || !text.trim()}>Send</Button>
            </Stack>
          </Stack>
        )}
      </CardContent>
      <Dialog open={confirm} onClose={() => !busy && setConfirm(false)}>
        <DialogTitle>Delete this post?</DialogTitle>
        <DialogContent>
          <DialogContentText>This action cannot be undone.</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirm(false)} disabled={busy}>Cancel</Button>
          <Button onClick={remove} color="error" variant="contained" disabled={busy}>Delete</Button>
        </DialogActions>
      </Dialog>
    </Card>
  );
}
