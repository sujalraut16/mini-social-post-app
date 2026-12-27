import { useEffect, useState } from "react";
import { Alert, Box, Button, Paper, Stack, TextField, Typography } from "@mui/material";
import PhotoCamera from "@mui/icons-material/PhotoCamera";
import api, { errorText } from "../api.js";

export default function CreatePost({ onCreated }) {
  const [text, setText] = useState("");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [status, setStatus] = useState(null);
  const [busy, setBusy] = useState(false);

  // Free the old preview URL when it changes
  useEffect(() => () => URL.revokeObjectURL(preview), [preview]);

  const choose = (file) => {
    if (file && file.size > 5 * 1024 * 1024) return setStatus({ type: "error", msg: "Image must be under 5 MB." });
    setImage(file || null);
    setPreview(file ? URL.createObjectURL(file) : "");
    setStatus(null);
  };

  const publish = async () => {
    const body = new FormData(); // needed to send a file
    body.append("text", text);
    if (image) body.append("image", image);
    setBusy(true);
    try {
      const { data } = await api.post("/posts", body);
      onCreated(data);
      setText("");
      choose(null);
      setStatus({ type: "success", msg: "Post published." });
    } catch (e) {
      setStatus({ type: "error", msg: errorText(e) });
    }
    setBusy(false);
  };

  return (
    <Paper sx={{ p: 2 }}>
      <Stack spacing={1.5}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>Create post</Typography>
        <TextField multiline minRows={2} placeholder="What's on your mind?" value={text}
          onChange={(e) => setText(e.target.value)} slotProps={{ htmlInput: { maxLength: 1000 } }} />
        {preview && (
          <Box>
            <Box component="img" src={preview} alt="Selected" sx={{ width: "100%", borderRadius: 2 }} />
            <Button color="error" onClick={() => choose(null)}>Remove image</Button>
          </Box>
        )}
        {status && <Alert severity={status.type}>{status.msg}</Alert>}
        <Stack direction="row" sx={{ justifyContent: "space-between" }}>
          <Button component="label" startIcon={<PhotoCamera />}>
            Photo
            <input hidden type="file" accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={(e) => { choose(e.target.files[0]); e.target.value = ""; }} />
          </Button>
          <Button variant="contained" onClick={publish} disabled={busy || (!text.trim() && !image)}>
            {busy ? "Posting..." : "Post"}
          </Button>
        </Stack>
      </Stack>
    </Paper>
  );
}
