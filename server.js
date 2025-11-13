const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// 🔄 Fonction utilitaire pour lire les articles
function readArticles(callback) {
  fs.readFile('articles.json', 'utf8', (err, data) => {
    if (err) return callback(err);
    let articles = [];
    try {
      articles = JSON.parse(data);
    } catch (e) {
      return callback(new Error('Fichier JSON invalide'));
    }
    callback(null, articles);
  });
}

// 📝 Ajouter un nouvel article
app.post('/api/articles', (req, res) => {
  const { title, content, image, date } = req.body;
  if (!title || !content || !image || !date) {
    return res.status(400).json({ error: 'Champs manquants' });
  }

  const newArticle = {
    id: Date.now(),
    title,
    content,
    image,
    date
  };

  readArticles((err, articles) => {
    if (err) return res.status(500).json({ error: err.message });

    articles.push(newArticle);

    fs.writeFile('articles.json', JSON.stringify(articles, null, 2), err => {
      if (err) {
        console.error("Erreur d’écriture :", err);
        return res.status(500).json({ error: 'Erreur d’écriture du fichier' });
      }
      res.json({ message: 'Article ajouté avec succès' });
    });
  });
});

// 📄 Lire tous les articles
app.get('/api/articles', (req, res) => {
  readArticles((err, articles) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(articles);
  });
});

// 🗑️ Supprimer un article par ID
app.delete('/api/articles/:id', (req, res) => {
  const articleId = Number(req.params.id);

  readArticles((err, articles) => {
    if (err) return res.status(500).json({ error: err.message });

    const index = articles.findIndex(article => article.id === articleId);
    if (index === -1) {
      return res.status(404).json({ error: 'Article introuvable' });
    }

    articles.splice(index, 1);

    fs.writeFile('articles.json', JSON.stringify(articles, null, 2), err => {
      if (err) {
        console.error("Erreur d’écriture :", err);
        return res.status(500).json({ error: 'Erreur d’écriture du fichier' });
      }
      res.json({ message: 'Article supprimé avec succès' });
    });
  });
});

// ✏️ Modifier un article existant
app.put('/api/articles/:id', (req, res) => {
  const articleId = Number(req.params.id);
  const { title, content, image, date } = req.body;

  readArticles((err, articles) => {
    if (err) return res.status(500).json({ error: err.message });

    const index = articles.findIndex(article => article.id === articleId);
    if (index === -1) {
      return res.status(404).json({ error: 'Article introuvable' });
    }

    articles[index] = {
      ...articles[index],
      title: title || articles[index].title,
      content: content || articles[index].content,
      image: image || articles[index].image,
      date: date || articles[index].date
    };

    fs.writeFile('articles.json', JSON.stringify(articles, null, 2), err => {
      if (err) {
        console.error("Erreur d’écriture :", err);
        return res.status(500).json({ error: 'Erreur d’écriture du fichier' });
      }
      res.json({ message: 'Article modifié avec succès' });
    });
  });
});

// 🚀 Lancer le serveur
app.listen(PORT, () => {
  console.log(`✅ Serveur lancé sur http://localhost:${PORT}`);
});