# Run Tracker - Cloud-Based Running Performance API

## Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure MongoDB Atlas
Update `.env` with your MongoDB Atlas connection string:
```
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/runtracker
```

### 3. Run Locally
```bash
npm start
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /run | Add a new run (body: `{distance, time}`) |
| GET | /runs | Get all runs |
| GET | /stats | Get total distance & average pace |
| GET | /best | Get best recorded pace |
| DELETE | /run/:id | Delete a run by ID |

## MongoDB Atlas Setup

1. Create a cluster at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a database user with read/write permissions
3. Whitelist IP `0.0.0.0/0` for access
4. Copy the connection string to `.env`

## AWS EC2 Deployment

1. Launch Ubuntu instance on EC2
2. Open ports 3000 (TCP) and 80 (HTTP) in security group
3. SSH into instance and install:
   ```bash
   sudo apt update
   sudo apt install nodejs npm
   ```
4. Clone project and run:
   ```bash
   npm install
   npm start
   ```
5. Access at `http://<EC2-IP>:3000`
