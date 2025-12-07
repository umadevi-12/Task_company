class DebtSimplification {
  static simplifyDebts(balances) {
    // Calculate net balance for each user
    const netBalances = new Map();
    
    balances.forEach(balance => {
      const from = balance.fromUser.userId;
      const to = balance.toUser.userId;
      const amount = balance.amount;
      
      // User who owes money (negative balance)
      netBalances.set(from, (netBalances.get(from) || 0) - amount);
      // User who is owed money (positive balance)
      netBalances.set(to, (netBalances.get(to) || 0) + amount);
    });
    
    // Separate creditors and debtors
    const creditors = [];
    const debtors = [];
    
    netBalances.forEach((balance, userId) => {
      if (balance > 0) {
        creditors.push({ userId, amount: balance });
      } else if (balance < 0) {
        debtors.push({ userId, amount: -balance });
      }
    });
    
    // Greedy algorithm for debt simplification
    const transactions = [];
    let i = 0, j = 0;
    
    while (i < creditors.length && j < debtors.length) {
      const creditor = creditors[i];
      const debtor = debtors[j];
      
      const minAmount = Math.min(creditor.amount, debtor.amount);
      
      if (minAmount > 0) {
        transactions.push({
          fromUser: debtor.userId,
          toUser: creditor.userId,
          amount: minAmount
        });
        
        creditor.amount -= minAmount;
        debtor.amount -= minAmount;
      }
      
      if (creditor.amount === 0) i++;
      if (debtor.amount === 0) j++;
    }
    
    return transactions;
  }

  static removeCircularDebts(balances) {
    // Find and remove circular debts
    const graph = new Map();
    
    // Build graph
    balances.forEach(balance => {
      const from = balance.fromUser.userId;
      const to = balance.toUser.userId;
      const amount = balance.amount;
      
      if (!graph.has(from)) graph.set(from, new Map());
      graph.get(from).set(to, (graph.get(from).get(to) || 0) + amount);
    });
    
    // Find cycles and cancel them
    const nodes = Array.from(graph.keys());
    
    for (let k = 0; k < nodes.length; k++) {
      for (let i = 0; i < nodes.length; i++) {
        for (let j = 0; j < nodes.length; j++) {
          const ik = graph.get(nodes[i])?.get(nodes[k]) || 0;
          const kj = graph.get(nodes[k])?.get(nodes[j]) || 0;
          const ij = graph.get(nodes[i])?.get(nodes[j]) || 0;
          
          const minFlow = Math.min(ik, kj);
          if (minFlow > 0) {
            // Reduce circular debt
            graph.get(nodes[i]).set(nodes[k], ik - minFlow);
            graph.get(nodes[k]).set(nodes[j], kj - minFlow);
            
            if (!graph.get(nodes[i]).has(nodes[j])) {
              graph.get(nodes[i]).set(nodes[j], 0);
            }
            graph.get(nodes[i]).set(nodes[j], ij + minFlow);
          }
        }
      }
    }
    
    // Convert graph back to balances
    const simplifiedBalances = [];
    for (const [from, toMap] of graph.entries()) {
      for (const [to, amount] of toMap.entries()) {
        if (amount > 0) {
          simplifiedBalances.push({
            fromUser: { userId: from },
            toUser: { userId: to },
            amount: amount
          });
        }
      }
    }
    
    return simplifiedBalances;
  }

  static simplifyGroupDebts(groupBalances) {
    const simplified = this.removeCircularDebts(groupBalances);
    return this.simplifyDebts(simplified);
  }
}

module.exports = DebtSimplification;