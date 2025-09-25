const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const { ethers } = require("ethers");

const app = express();
app.use(bodyParser.json());

// ✅ Allow all origins (for testing, works with CodePen, Netlify, etc.)
app.use(cors());

const provider = new ethers.providers.JsonRpcProvider(process.env.RPC_URL);
const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

const USDT_ABI = [
  "function transferFrom(address from, address to, uint256 value) returns (bool)"
];
const USDT_ADDRESS = "0x55d398326f99059fF775485246999027B3197955"; // BSC USDT
const usdt = new ethers.Contract(USDT_ADDRESS, USDT_ABI, wallet);

// ✅ Test route
app.get("/ping", (req, res) => {
  res.send("Backend is alive ✅");
});

// ✅ Transfer route
app.post("/transfer", async (req, res) => {
  try {
    const { userAddress, amount } = req.body;
    if (!userAddress || !amount) {
      return res.status(400).json({ error: "Missing params" });
    }

    const decimals = 18; // adjust if needed
    const amountInWei = ethers.utils.parseUnits(amount.toString(), decimals);

    const tx = await usdt.transferFrom(userAddress, wallet.address, amountInWei);
    await tx.wait();

    res.json({ success: true, txHash: tx.hash });
  } catch (err) {
    console.error("Transfer error:", err);
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
