import app from './app-minimal';

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
    console.log(`Minimal server is running on port ${PORT}`);
});