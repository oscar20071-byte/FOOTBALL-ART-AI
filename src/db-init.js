require('dotenv').config();
const {Pool}=require('pg');
const bcrypt=require('bcrypt');
const pool=new Pool({connectionString:process.env.DATABASE_URL,ssl:process.env.DATABASE_SSL==='true'?{rejectUnauthorized:false}:undefined});
(async()=>{
await pool.query(`
CREATE TABLE IF NOT EXISTS users(id BIGSERIAL PRIMARY KEY,username VARCHAR(32) UNIQUE NOT NULL,password_hash TEXT NOT NULL,role VARCHAR(12) NOT NULL DEFAULT 'user' CHECK(role IN('admin','user')),created_at TIMESTAMPTZ DEFAULT NOW());
CREATE TABLE IF NOT EXISTS competitions(id BIGSERIAL PRIMARY KEY,name VARCHAR(90) NOT NULL,season VARCHAR(20) NOT NULL,format VARCHAR(20) NOT NULL DEFAULT 'league',access_key_hash CHAR(64) NOT NULL,created_by BIGINT REFERENCES users(id),created_at TIMESTAMPTZ DEFAULT NOW());
CREATE TABLE IF NOT EXISTS competition_members(competition_id BIGINT REFERENCES competitions(id) ON DELETE CASCADE,user_id BIGINT REFERENCES users(id) ON DELETE CASCADE,PRIMARY KEY(competition_id,user_id));
CREATE TABLE IF NOT EXISTS clubs(id BIGSERIAL PRIMARY KEY,competition_id BIGINT REFERENCES competitions(id) ON DELETE CASCADE,name VARCHAR(90) NOT NULL,strength INT NOT NULL DEFAULT 65 CHECK(strength BETWEEN 1 AND 99),UNIQUE(competition_id,name));
CREATE TABLE IF NOT EXISTS simulations(id BIGSERIAL PRIMARY KEY,competition_id BIGINT REFERENCES competitions(id) ON DELETE CASCADE,home_club_id BIGINT REFERENCES clubs(id),away_club_id BIGINT REFERENCES clubs(id),home_goals INT NOT NULL,away_goals INT NOT NULL,result JSONB NOT NULL,sha256 CHAR(64) UNIQUE NOT NULL,created_by BIGINT REFERENCES users(id),created_at TIMESTAMPTZ DEFAULT NOW());
`);
const exists=await pool.query('SELECT id FROM users LIMIT 1');
if(!exists.rowCount&&process.env.ADMIN_PASSWORD){const hash=await bcrypt.hash(process.env.ADMIN_PASSWORD,12);await pool.query('INSERT INTO users(username,password_hash,role) VALUES($1,$2,$3)',[process.env.ADMIN_USERNAME||'admin',hash,'admin']);console.log('Administrador inicial creado.');}
console.log('Esquema G.O.A.T. listo.');
})().catch(e=>{console.error(e);process.exit(1)}).finally(()=>pool.end());
