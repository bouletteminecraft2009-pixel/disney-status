async function updateStatus(attraction, status) {
    await fetch("/update", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ attraction, status })
    });

    alert("Statut mis à jour !");
}