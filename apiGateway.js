// apiGateway.js
const express = require('express');
const { ApolloServer } = require('@apollo/server');
const { expressMiddleware } = require('@as-integrations/express4');
const cors = require('cors');
const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');

// Charger les fichiers proto
const movieProtoPath = 'movie.proto';
const tvShowProtoPath = 'tvShow.proto';

const resolvers = require('./resolvers');
const typeDefs = require('fs').readFileSync('./schema.gql', 'utf8');

// Créer app Express
const app = express();
app.use(express.json());

// Charger proto movies
const movieProtoDefinition = protoLoader.loadSync(movieProtoPath, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

// Charger proto tvShows
const tvShowProtoDefinition = protoLoader.loadSync(tvShowProtoPath, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

const movieProto = grpc.loadPackageDefinition(movieProtoDefinition).movie;
const tvShowProto = grpc.loadPackageDefinition(tvShowProtoDefinition).tvShow;

// Apollo Server
const server = new ApolloServer({ typeDefs, resolvers });

server.start().then(() => {
  app.use(
    '/graphql',
    cors(),
    express.json(),
    expressMiddleware(server)
  );
});


// ==========================
// REST - MOVIES
// ==========================

// GET all movies
app.get('/movies', (req, res) => {
  const client = new movieProto.MovieService(
    'localhost:50051',
    grpc.credentials.createInsecure()
  );

  client.searchMovies({}, (err, response) => {
    if (err) res.status(500).send(err);
    else res.json(response.movies);
  });
});

// GET movie by id
app.get('/movies/:id', (req, res) => {
  const client = new movieProto.MovieService(
    'localhost:50051',
    grpc.credentials.createInsecure()
  );

  client.getMovie({ movie_id: req.params.id }, (err, response) => {
    if (err) res.status(500).send(err);
    else res.json(response.movie);
  });
});

// CREATE movie
app.post('/movies', (req, res) => {
  const client = new movieProto.MovieService(
    'localhost:50051',
    grpc.credentials.createInsecure()
  );

  client.createMovie(req.body, (err, response) => {
    if (err) res.status(500).send(err);
    else res.json(response.movie);
  });
});

// UPDATE movie
app.put('/movies/:id', (req, res) => {
  const client = new movieProto.MovieService(
    'localhost:50051',
    grpc.credentials.createInsecure()
  );

  client.updateMovie(
    { id: req.params.id, ...req.body },
    (err, response) => {
      if (err) res.status(500).send(err);
      else res.json(response.movie);
    }
  );
});

// DELETE movie
app.delete('/movies/:id', (req, res) => {
  const client = new movieProto.MovieService(
    'localhost:50051',
    grpc.credentials.createInsecure()
  );

  client.deleteMovie({ id: req.params.id }, (err, response) => {
    if (err) res.status(500).send(err);
    else res.json(response);
  });
});


// ==========================
// REST - TV SHOWS
// ==========================

// GET all tv shows
app.get('/tvshows', (req, res) => {
  const client = new tvShowProto.TVShowService(
    'localhost:50052',
    grpc.credentials.createInsecure()
  );

  client.searchTvshows({}, (err, response) => {
    if (err) res.status(500).send(err);
    else res.json(response.tv_shows);
  });
});

// GET tv show by id
app.get('/tvshows/:id', (req, res) => {
  const client = new tvShowProto.TVShowService(
    'localhost:50052',
    grpc.credentials.createInsecure()
  );

  client.getTvshow({ tv_show_id: req.params.id }, (err, response) => {
    if (err) res.status(500).send(err);
    else res.json(response.tv_show);
  });
});

// CREATE tv show
app.post('/tvshows', (req, res) => {
  const client = new tvShowProto.TVShowService(
    'localhost:50052',
    grpc.credentials.createInsecure()
  );

  client.createTvshow(req.body, (err, response) => {
    if (err) res.status(500).send(err);
    else res.json(response.tv_show);
  });
});

// UPDATE tv show
app.put('/tvshows/:id', (req, res) => {
  const client = new tvShowProto.TVShowService(
    'localhost:50052',
    grpc.credentials.createInsecure()
  );

  client.updateTvshow(
    { id: req.params.id, ...req.body },
    (err, response) => {
      if (err) res.status(500).send(err);
      else res.json(response.tv_show);
    }
  );
});

// DELETE tv show
app.delete('/tvshows/:id', (req, res) => {
  const client = new tvShowProto.TVShowService(
    'localhost:50052',
    grpc.credentials.createInsecure()
  );

  client.deleteTvshow({ id: req.params.id }, (err, response) => {
    if (err) res.status(500).send(err);
    else res.json(response);
  });
});


// ==========================
// START SERVER
// ==========================
const port = 3000;
app.listen(port, () => {
  console.log(`API Gateway en cours d'exécution sur le port ${port}`);
});