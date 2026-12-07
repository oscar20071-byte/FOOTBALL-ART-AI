require('dotenv').config();
const {Pool}=require('pg');
const bcrypt=require('bcrypt');
const pool=new Pool({connectionString:process.env.DATABASE_URL,ssl:process.env.DATABASE_SSL==='true'?{rejectUnauthorized:false}:undefined});
(async()=>{
await pool.query(`
CREATE TABLE IF NOT EXISTS users(id BIGSERIAL PRIMARY KEY,username VARCHAR(32) UNIQUE NOT NULL,password_hash TEXT NOT NULL,role VARCHAR(12) NOT NULL DEFAULT 'user' CHECK(role IN('admin','user')),created_at TIMESTAMPTZ DEFAULT NOW());
CREATE TABLE IF NOT EXISTS competitions(id BIGSERIAL PRIMARY KEY,name VARCHAR(90) NOT NULL,season VARCHAR(20) NOT NULL,format TEXT NOT NULL DEFAULT 'liga_una_vuelta',access_key_hash CHAR(64) NOT NULL,created_by BIGINT REFERENCES users(id),created_at TIMESTAMPTZ DEFAULT NOW());
ALTER TABLE competitions ALTER COLUMN format TYPE TEXT;
ALTER TABLE competitions ALTER COLUMN format SET DEFAULT 'liga_una_vuelta';
CREATE TABLE IF NOT EXISTS competition_members(competition_id BIGINT REFERENCES competitions(id) ON DELETE CASCADE,user_id BIGINT REFERENCES users(id) ON DELETE CASCADE,PRIMARY KEY(competition_id,user_id));
CREATE TABLE IF NOT EXISTS clubs(id BIGSERIAL PRIMARY KEY,competition_id BIGINT REFERENCES competitions(id) ON DELETE CASCADE,name VARCHAR(90) NOT NULL,strength INT NOT NULL DEFAULT 65 CHECK(strength BETWEEN 1 AND 99),UNIQUE(competition_id,name));
CREATE TABLE IF NOT EXISTS simulations(id BIGSERIAL PRIMARY KEY,competition_id BIGINT REFERENCES competitions(id) ON DELETE CASCADE,home_club_id BIGINT REFERENCES clubs(id),away_club_id BIGINT REFERENCES clubs(id),home_goals INT NOT NULL,away_goals INT NOT NULL,result JSONB NOT NULL,sha256 CHAR(64) UNIQUE NOT NULL,created_by BIGINT REFERENCES users(id),created_at TIMESTAMPTZ DEFAULT NOW());
`);
if(process.env.ADMIN_PASSWORD){
  const username=process.env.ADMIN_USERNAME||'admin';
  if(!/^[a-zA-Z0-9_]{3,32}$/.test(username)) throw new Error('ADMIN_USERNAME debe tener entre 3 y 32 caracteres alfanuméricos o guion bajo.');
  if(process.env.ADMIN_PASSWORD.length<10||process.env.ADMIN_PASSWORD.length>72) throw new Error('ADMIN_PASSWORD debe tener entre 10 y 72 caracteres.');
  const passwordHash=await bcrypt.hash(process.env.ADMIN_PASSWORD,12);
  await pool.query('INSERT INTO users(username,password_hash,role) VALUES($1,$2,$3) ON CONFLICT(username) DO UPDATE SET password_hash=EXCLUDED.password_hash, role=EXCLUDED.role',[username,passwordHash,'admin']);
  console.log('Cuenta administradora configurada.');
}else{
  console.warn('ADMIN_PASSWORD no está configurada; no se creó ni actualizó la cuenta administradora.');
}
console.log('Esquema G.O.A.T. listo.');
})().catch(e=>{console.error(e);process.exit(1)}).finally(()=>pool.end());
