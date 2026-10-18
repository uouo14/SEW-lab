import xml.etree.ElementTree as ET
from sys import argv

class Converter():
    def __init__(self, path : str):
        self.filePath = path
        self.NAMESPACE = "http://www.uniovi.es"
        self.COLORS = {
            "red": "#FF0000FF",
            "blue": "#FFFF0000",
            "green": "#FF00FF00",
            "yellow": "#FF00FFFF"
        }
        self.root = ET.Element('kml', xmlns="http://www.opengis.net/kml/2.2")
        self.doc = ET.SubElement(self.root, 'Document')
        self.addStyles()
        
    def addStyles(self):
        for color in self.COLORS:
            style = ET.SubElement(self.doc, "Style", {
                "id": color
            })
            iconStyle = ET.SubElement(style, "IconStyle")
            ET.SubElement(iconStyle, "color").text = self.COLORS[color]
        
    def getNameSpaceName(self, name : str) -> str:
        return "{" + self.NAMESPACE + "}" + name
    
    def pointToKML(self, point : ET.Element, color = "yellow") -> ET.SubElement:
        placeMark = ET.SubElement(self.doc, 'Placemark')
        ET.SubElement(placeMark, 'name').text = (point.text or "Unnamed")
        ET.SubElement(placeMark, "styleUrl").text = "#" + color
        
        newPoint = ET.SubElement(placeMark, 'Point')
        ET.SubElement(newPoint, 'coordinates').text = '{},{},{}'.format(point.get("longitude"), point.get("latitude"), point.get("altitude"))
        ET.SubElement(newPoint, 'altitudeMode').text = "relativeToGround"
        return placeMark

    def milestoneToKML(self, milestone : ET.Element):
        milestoneType = milestone.get("type")
        color = "green"
        if milestoneType == "sprint":
            color = "blue"
        placeMark = self.pointToKML(milestone.find(self.getNameSpaceName("point")), color)
        ET.SubElement(placeMark, 'description').text = milestoneType
        
    def createPath(self):
        tree = ET.parse(self.filePath)
        
        allPoints = tree.findall(f".//{self.getNameSpaceName('route')}//{self.getNameSpaceName('point')}")
        
        coords = ""
        
        for point in allPoints:
            coords += '{},{},{}\n'.format(point.get("longitude"), point.get("latitude"), point.get("altitude"))
        
        ET.SubElement(self.doc,'name').text = "Route"
        placeMark = ET.SubElement(self.doc, 'Placemark')
        lineString = ET.SubElement(placeMark, 'LineString')
        ET.SubElement(lineString, 'extrude').text = "1"
        ET.SubElement(lineString, 'tessellation').text = "1"
        ET.SubElement(lineString, 'coordinates').text = coords
        ET.SubElement(lineString, 'altitudeMode').text = "relativeToGround"

        style = ET.SubElement(placeMark, 'Style')
        lineStyle = ET.SubElement(style, 'LineStyle')
        ET.SubElement (lineStyle, 'color').text = "#ff000000"
        ET.SubElement (lineStyle, 'width').text = "5"
    
    def changeName(self, element : ET.Element, newName : str):
        element.find("name").text = newName
    
    def createPoints(self):
        tree = ET.parse(self.filePath)

        startPoint = tree.find(f".//{self.getNameSpaceName('start-point')}")
        endPoint = tree.find(f".//{self.getNameSpaceName('end-point')}")
        normalPoints = tree.findall(f".//{self.getNameSpaceName('route')}/{self.getNameSpaceName('point')}")
        milestones = tree.findall(f".//{self.getNameSpaceName('route')}/{self.getNameSpaceName('milestone')}")
        
        for point in normalPoints:
            self.pointToKML(point)
        
        for milestone in milestones:
            self.milestoneToKML(milestone)
        
        self.changeName(self.pointToKML(startPoint.find(self.getNameSpaceName('point')), "red"), startPoint.text)
        self.changeName(self.pointToKML(endPoint.find(self.getNameSpaceName('point')), "red"), endPoint.text)
        
        
    def save(self, name : str):
        tree = ET.ElementTree(self.root)
        ET.indent(tree)
        tree.write(name, encoding='utf-8', xml_declaration=True)
    
    def convertFile(self):
        self.createPoints()
        self.createPath()
        self.save("result.kml")

if __name__ == "__main__":
    if len(argv) != 2:
        print("Wrong use!\nCorrect use is: py xml2kml.py [origin path]")
        exit()
    
    converter = Converter(argv[1])
    converter.convertFile()