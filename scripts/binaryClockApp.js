angular.module('binaryClockApp', [])

// Pads a number to two digits ("7" -> "07"). Blank until the first tick sets
// the time fields.
.filter('twoDigits', function() {
  return function(n) {
    if (n === undefined) return '';
    return (n < 10 ? '0' : '') + n;
  };
})

.controller('ClockCtrl', function($scope, $interval) {
  $scope.showColorMenu = false;
  $scope.colorScheme = 'firenze';

  $scope.setColorScheme = function(scheme) {
    $scope.colorScheme = scheme;
  }

  $interval(function(){
    var time = new Date();
    $scope.hours = new Date(time).getHours();
    $scope.minutes = new Date(time).getMinutes();
    $scope.seconds = new Date(time).getSeconds();
  }, 1000);
})