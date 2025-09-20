function average(arr) {
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

$("#calculateBtn").click(function () {
  const instrumentKey = $("#instrumentKey").val().trim();
  const fromDate = $("#fromDate").val().trim();
  const toDate = $("#toDate").val().trim();

  if (!instrumentKey || !fromDate || !toDate) {
      alert("Please fill all fields!");
      return;
  }

  const url = `https://api.upstox.com/v3/historical-candle/NSE_EQ|${instrumentKey}/days/1/${toDate}/${fromDate}`;

  $.ajax({
      url: url,
      type: 'GET',
      headers: {
          'Accept': 'application/json'
      },
      success: function (data) {
        console.log(url)
          if (!data || !data.data || !data.data.candles || data.data.candles.length < 1) {
              alert("Not enough data to calculate.");
              return;
          }

          const candles = data.data.candles;

          let minValues = [];
          let maxValues = [];

          for (let i = 1; i < candles.length; i++) {
            const day = candles[i];
            const open = day[1];
            const high = day[2];
            const low = day[3];

              const highMinusOpen = high - open;
              // console.log("high - open")
              // console.log(highMinusOpen)
              const openMinusLow = open - low;
              // console.log("open - low")
              // console.log(openMinusLow)

              minValues.push(Math.min(highMinusOpen, openMinusLow));
              maxValues.push(Math.max(highMinusOpen, openMinusLow));
          };

          const minAvg = average(minValues);
          const maxAvg = average(maxValues);

          // console.log(minAvg)
          // console.log(maxAvg)
          

          const todayOpen = candles[0][1];
          console.log(todayOpen)

          const upperBand = todayOpen + minAvg;
          const lowerBand = todayOpen - minAvg;

          console.log(upperBand)
          console.log(lowerBand)

          const upperTarget = todayOpen + maxAvg;
          const lowerTarget = todayOpen - maxAvg;

          const upperSL = upperBand - (maxAvg / 2);
          const lowerSL = lowerBand + (maxAvg / 2);

          $("#output").html(`
              <div style="color: green;"><strong>Upper Band:</strong> ${upperBand.toFixed(2)}</div>
              <div style="color: red;"><strong>Lower Band:</strong> ${lowerBand.toFixed(2)}</div>
              <div style="color: blue;"><strong>Upper Target:</strong> ${upperTarget.toFixed(2)}</div>
              <div style="color: purple;"><strong>Lower Target:</strong> ${lowerTarget.toFixed(2)}</div>
              <div style="color: orange;"><strong>Upper Stop Loss:</strong> ${upperSL.toFixed(2)}</div>
              <div style="color: brown;"><strong>Lower Stop Loss:</strong> ${lowerSL.toFixed(2)}</div>
          `);
      },
      error: function (xhr) {
          console.error(xhr.responseText);
          alert("Error fetching data from Upstox API. Check instrument key, access token, and date range.");
      }
  });
});
